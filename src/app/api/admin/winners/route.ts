import { NextResponse } from "next/server";

import { requireServerAdmin } from "@/lib/supabase/admin-auth";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export async function GET() {
  try {
    const check = await requireServerAdmin();
    if (!check.ok) {
      return NextResponse.json({ error: check.error }, { status: check.status });
    }

    const admin = createSupabaseAdminClient();
    const [
      { data: season },
      { data: categories, error: catErr },
      { data: winners, error },
      { data: standings, error: standingsError },
      { data: allArtists },
    ] = await Promise.all([
      admin.from("seasons").select("id").eq("is_current", true).maybeSingle(),
      admin.from("categories").select("id, name, display_order").order("display_order"),
      admin
        .from("winners")
        .select("*, categories(name), artists(name, slug, image_path, votes)")
        .order("created_at", { ascending: false }),
      admin.rpc("get_category_leaderboard"),
      admin.from("artists").select("id, name, slug, image_path, votes, artist_categories(category_id)").eq("status", "published"),
    ]);

    if (error || catErr) {
      return NextResponse.json({ error: error?.message ?? catErr?.message ?? "Failed to load winners" }, { status: 500 });
    }

    const tally = new Map<string, number>();
    const leaderByCategory = new Map<string, { id: string; name: string; slug: string; votes: number }>();

    if (!standingsError) {
      for (const row of (standings ?? []) as Array<{
        category_id: string;
        artist_id: string;
        artist_name: string;
        artist_slug: string;
        votes: number | string | null;
      }>) {
        const v = Number(row.votes ?? 0);
        tally.set(`${row.category_id}:${row.artist_id}`, v);
        if (!leaderByCategory.has(row.category_id)) {
          leaderByCategory.set(row.category_id, {
            id: row.artist_id,
            name: row.artist_name,
            slug: row.artist_slug,
            votes: v,
          });
        }
      }
    }

    const imageByArtistId = new Map<string, string | undefined>();
    for (const artist of allArtists ?? []) {
      imageByArtistId.set(artist.id, artist.image_path ?? undefined);
    }

    const publishedByCategory = new Map<string, (typeof winners extends Array<infer T> | null ? T : never)>();
    for (const w of winners ?? []) {
      if (!season || w.season_id === season.id) {
        publishedByCategory.set(w.category_id, w);
      }
    }

    const formatted = (categories ?? []).map((cat) => {
      const published = publishedByCategory.get(cat.id);
      if (published) {
        return {
          categoryId: cat.id,
          categoryName: cat.name,
          artistId: published.artist_id,
          artistSlug: published.artists?.slug ?? undefined,
          artistImageUrl: published.artists?.image_path ?? imageByArtistId.get(published.artist_id),
          artistName: published.artists?.name ?? "Nominee",
          votes: tally.get(`${cat.id}:${published.artist_id}`) ?? published.artists?.votes ?? 0,
          publishedAt: published.published_at,
        };
      }

      const leader = leaderByCategory.get(cat.id);
      return {
        categoryId: cat.id,
        categoryName: cat.name,
        artistId: leader?.id,
        artistSlug: leader?.slug,
        artistImageUrl: leader ? imageByArtistId.get(leader.id) : undefined,
        artistName: leader?.name ?? "No nominees yet",
        votes: leader?.votes ?? 0,
        publishedAt: null,
      };
    });

    return NextResponse.json(formatted);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const check = await requireServerAdmin();
  if (!check.ok) {
    return NextResponse.json({ error: check.error }, { status: check.status });
  }

  try {
    const { categoryId } = await request.json();
    const admin = createSupabaseAdminClient();

    // 1. Season must be closed to publish winners
    const { data: season } = await admin
      .from("seasons")
      .select("*")
      .eq("is_current", true)
      .single();

    if (!season || season.voting_status !== "closed") {
      return NextResponse.json(
        { error: "Winners can only be published once voting is closed." },
        { status: 400 },
      );
    }

    // 2. Category details
    const { data: category } = await admin
      .from("categories")
      .select("name")
      .eq("id", categoryId)
      .single();

    if (!category) {
      return NextResponse.json({ error: "Category not found" }, { status: 404 });
    }

    // 3. Find the top-voted published artist in that category. Only votes cast
    // in this category count: an artist's all-category total can be higher than
    // the person who actually leads this category.
    let topArtist: { id: string; name: string; slug: string } | null = null;
    let categoryVotes = 0;

    const { data: standings, error: standingsError } = await admin.rpc("get_category_leaderboard", {
      p_season_id: season.id,
    });

    if (!standingsError) {
      // The function orders each category by votes descending, so the first
      // matching row is the leader.
      const top = ((standings ?? []) as Array<{
        category_id: string;
        artist_id: string;
        artist_name: string;
        artist_slug: string;
        votes: number | string | null;
      }>).find((row) => row.category_id === categoryId);

      if (top) {
        topArtist = { id: top.artist_id, name: top.artist_name, slug: top.artist_slug };
        categoryVotes = Number(top.votes ?? 0);
      }
    } else {
      // Database has not run migration 17 yet: keep the old behaviour rather
      // than refusing to publish winners.
      const { data: legacyTop } = await admin
        .from("artists")
        .select("id, name, slug, votes, artist_categories!inner(category_id)")
        .eq("artist_categories.category_id", categoryId)
        .eq("status", "published")
        .order("votes", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (legacyTop) {
        topArtist = { id: legacyTop.id, name: legacyTop.name, slug: legacyTop.slug };
        categoryVotes = legacyTop.votes ?? 0;
      }
    }

    if (!topArtist) {
      return NextResponse.json(
        { error: "No published nominees found in this category." },
        { status: 400 },
      );
    }

    const now = new Date().toISOString();
    const { data: winner, error: upsertErr } = await admin
      .from("winners")
      .upsert(
        {
          season_id: season.id,
          category_id: categoryId,
          artist_id: topArtist.id,
          published_at: now,
        },
        { onConflict: "season_id, category_id" },
      )
      .select()
      .single();

    if (upsertErr || !winner) {
      return NextResponse.json({ error: upsertErr?.message ?? "Publish failed" }, { status: 500 });
    }

    await admin.from("audit_logs").insert({
      user_id: check.user.id,
      action: "publish_winner",
      entity_type: "winner",
      entity_id: winner.id,
      details: { categoryId, artistId: topArtist.id, artistName: topArtist.name, votes: categoryVotes },
    });

    return NextResponse.json({
      categoryId,
      categoryName: category.name,
      artistId: topArtist.id,
      artistSlug: topArtist.slug,
      artistName: topArtist.name,
      votes: categoryVotes,
      publishedAt: now,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Internal error" },
      { status: 500 },
    );
  }
}

