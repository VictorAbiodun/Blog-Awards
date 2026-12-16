"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface Trophy3DViewerHandle {
  resetView: () => void;
  captureStudioPoster: () => Promise<string>;
}

interface Trophy3DViewerProps {
  artistName: string;
  categoryName: string;
  seasonName?: string;
  autoRotate?: boolean;
}

const MODEL_URL = "/models/blog-awards-trophy.glb";

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth || !current) {
      current = next;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  tracking: number,
) {
  const chars = Array.from(text);
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth = widths.reduce((sum, w) => sum + w, 0) + tracking * Math.max(0, chars.length - 1);
  let x = centerX - totalWidth / 2;
  ctx.textAlign = "left";
  for (let i = 0; i < chars.length; i += 1) {
    ctx.fillText(chars[i], x, y);
    x += widths[i] + tracking;
  }
  ctx.textAlign = "center";
}

/**
 * Removes ONLY the placeholder category text ("RISING ARTIST OF THE YEAR", y in 1.28..1.58)
 * from the original 3D extruded Lettering mesh, keeping 100% of the real 3D Equalizer,
 * BLOG AWARDS, RECOGNISING THE NEXT BIG SOUND, stars, WINNER, and gold swoosh untouched.
 */
function stripPlaceholderCategoryBand(geometry: THREE.BufferGeometry, yMin: number, yMax: number) {
  const pos = geometry.getAttribute("position");
  if (!pos) return;

  const index = geometry.getIndex();
  if (index) {
    const src = index.array;
    const kept: number[] = [];
    for (let i = 0; i < src.length; i += 3) {
      const a = src[i];
      const b = src[i + 1];
      const c = src[i + 2];
      const avgY = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
      if (avgY < yMin || avgY > yMax) {
        kept.push(a, b, c);
      }
    }
    geometry.setIndex(kept);
    return;
  }

  // Non-indexed fallback
  const keptPos: number[] = [];
  const normal = geometry.getAttribute("normal");
  const keptNorm: number[] = [];
  for (let i = 0; i < pos.count; i += 3) {
    const avgY = (pos.getY(i) + pos.getY(i + 1) + pos.getY(i + 2)) / 3;
    if (avgY < yMin || avgY > yMax) {
      for (let k = 0; k < 3; k += 1) {
        keptPos.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
        if (normal) keptNorm.push(normal.getX(i + k), normal.getY(i + k), normal.getZ(i + k));
      }
    }
  }
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(keptPos, 3));
  if (normal) geometry.setAttribute("normal", new THREE.Float32BufferAttribute(keptNorm, 3));
}

/**
 * Renders crisp metallic-gold typography onto a transparent CanvasTexture
 * for either the Category slot or the Winner Name slot on the 3D shield.
 */
function createGoldTextPlateTexture(
  text: string,
  options: {
    width: number;
    height: number;
    maxLines: number;
    maxFontSize: number;
    minFontSize: number;
    fontWeight: 700 | 800;
    tracking: number;
    bright?: boolean;
  },
): THREE.CanvasTexture {
  const { width, height, maxLines, maxFontSize, minFontSize, fontWeight, tracking, bright } = options;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;

  ctx.clearRect(0, 0, width, height);

  const goldGrad = ctx.createLinearGradient(0, 0, width, height);
  if (bright) {
    goldGrad.addColorStop(0, "#fff2bd");
    goldGrad.addColorStop(0.5, "#f0cf6b");
    goldGrad.addColorStop(1, "#d4a63a");
  } else {
    goldGrad.addColorStop(0, "#f5da82");
    goldGrad.addColorStop(0.5, "#dfc05b");
    goldGrad.addColorStop(1, "#c89b32");
  }

  ctx.fillStyle = goldGrad;
  ctx.textBaseline = "middle";

  const upper = text.trim().toUpperCase();
  const maxTextWidth = width - 48;
  let fontSize = maxFontSize;
  ctx.font = `${fontWeight} ${fontSize}px "Montserrat", "Segoe UI", Arial, sans-serif`;
  let lines = wrapText(ctx, upper, maxTextWidth);

  while (
    (lines.length > maxLines ||
      lines.some((line) => ctx.measureText(line).width + tracking * Math.max(0, line.length - 1) > maxTextWidth)) &&
    fontSize > minFontSize
  ) {
    fontSize -= 4;
    ctx.font = `${fontWeight} ${fontSize}px "Montserrat", "Segoe UI", Arial, sans-serif`;
    lines = wrapText(ctx, upper, maxTextWidth);
  }
  lines = lines.slice(0, maxLines);

  const lineHeight = fontSize * 1.18;
  const totalHeight = lineHeight * lines.length;
  let y = height / 2 - totalHeight / 2 + lineHeight / 2;

  for (const line of lines) {
    drawTrackedText(ctx, line, width / 2, y, tracking);
    y += lineHeight;
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export const Trophy3DViewer = forwardRef<Trophy3DViewerHandle, Trophy3DViewerProps>(
  function Trophy3DViewer({ artistName, categoryName, seasonName, autoRotate = true }, ref) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState<string | null>(null);

    const controlsRef = useRef<OrbitControls | null>(null);
    const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
    const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
    const sceneRef = useRef<THREE.Scene | null>(null);
    const autoRotateRef = useRef(autoRotate);

    useEffect(() => {
      autoRotateRef.current = autoRotate;
      if (controlsRef.current) {
        controlsRef.current.autoRotate = autoRotate;
      }
    }, [autoRotate]);

    useImperativeHandle(
      ref,
      () => ({
        resetView() {
          const camera = cameraRef.current;
          const controls = controlsRef.current;
          if (!camera || !controls) return;
          camera.position.set(0.55, 2.25, 5.15);
          controls.target.set(0, 1.95, 0);
          controls.update();
        },

        async captureStudioPoster(): Promise<string> {
          const renderer = rendererRef.current;
          const scene = sceneRef.current;
          const camera = cameraRef.current;
          if (!renderer || !scene || !camera) {
            throw new Error("3D trophy is still loading.");
          }

          const posterW = 1080;
          const posterH = 1350;

          const prevSize = new THREE.Vector2();
          renderer.getSize(prevSize);
          const prevAspect = camera.aspect;
          const prevPixelRatio = renderer.getPixelRatio();

          renderer.setPixelRatio(1);
          renderer.setSize(posterW, 980, false);
          camera.aspect = posterW / 980;
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);

          const trophySnapshot = renderer.domElement.toDataURL("image/png");

          renderer.setPixelRatio(prevPixelRatio);
          renderer.setSize(prevSize.x, prevSize.y, false);
          camera.aspect = prevAspect;
          camera.updateProjectionMatrix();
          renderer.render(scene, camera);

          const out = document.createElement("canvas");
          out.width = posterW;
          out.height = posterH;
          const ctx = out.getContext("2d")!;

          ctx.fillStyle = "#0a0a0a";
          ctx.fillRect(0, 0, posterW, posterH);

          const snapImg = await new Promise<HTMLImageElement>((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = trophySnapshot;
          });
          ctx.drawImage(snapImg, 0, 56, posterW, 980);

          const fade = ctx.createLinearGradient(0, 820, 0, 1080);
          fade.addColorStop(0, "rgba(10, 10, 10, 0)");
          fade.addColorStop(0.75, "rgba(10, 10, 10, 0.92)");
          fade.addColorStop(1, "#0a0a0a");
          ctx.fillStyle = fade;
          ctx.fillRect(0, 820, posterW, 280);

          ctx.strokeStyle = "rgba(212, 175, 55, 0.45)";
          ctx.lineWidth = 2;
          ctx.strokeRect(36, 36, posterW - 72, posterH - 72);

          ctx.strokeStyle = "#d4af37";
          ctx.lineWidth = 3;
          ctx.strokeRect(48, 48, posterW - 96, posterH - 96);

          ctx.textAlign = "center";
          ctx.fillStyle = "#d4af37";
          ctx.font = '700 24px "Montserrat", "Segoe UI", Arial, sans-serif';
          const seasonText = (seasonName || "2026 AWARDS").toUpperCase();
          drawTrackedText(ctx, `BLOG AWARDS  ·  ${seasonText}  ·  OFFICIAL E-AWARD`, posterW / 2, 100, 4);

          ctx.fillStyle = "#d4af37";
          ctx.font = '700 28px "Montserrat", "Segoe UI", Arial, sans-serif';
          drawTrackedText(ctx, categoryName.trim().toUpperCase(), posterW / 2, 1100, 5);

          const upperArtist = artistName.trim().toUpperCase();
          let artistSize = 72;
          ctx.font = `800 ${artistSize}px "Montserrat", "Segoe UI", Arial, sans-serif`;
          while (ctx.measureText(upperArtist).width > posterW - 140 && artistSize > 42) {
            artistSize -= 4;
            ctx.font = `800 ${artistSize}px "Montserrat", "Segoe UI", Arial, sans-serif`;
          }
          ctx.fillStyle = "#ffffff";
          drawTrackedText(ctx, upperArtist, posterW / 2, 1192, 6);

          ctx.fillStyle = "#a1a1aa";
          ctx.font = '600 20px "Montserrat", "Segoe UI", Arial, sans-serif';
          drawTrackedText(ctx, "RECOGNISING THE NEXT BIG SOUND", posterW / 2, 1252, 5);

          return out.toDataURL("image/png");
        },
      }),
      [artistName, categoryName, seasonName],
    );

    useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      let disposed = false;
      let animId = 0;

      const width = container.clientWidth || 560;
      const height = container.clientHeight || 460;

      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#0d0b08");
      sceneRef.current = scene;

      const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
      camera.position.set(0.55, 2.25, 5.15);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        preserveDrawingBuffer: true,
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      rendererRef.current = renderer;

      container.innerHTML = "";
      container.appendChild(renderer.domElement);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const ambient = new THREE.AmbientLight("#fff3d6", 0.55);
      scene.add(ambient);

      const keyLight = new THREE.DirectionalLight("#ffe4a8", 2.4);
      keyLight.position.set(3.5, 6.0, 5.0);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight("#d4af37", 1.8);
      rimLight.position.set(-4.5, 4.5, -3.5);
      scene.add(rimLight);

      const fillLight = new THREE.PointLight("#fff6df", 1.2, 18);
      fillLight.position.set(0, 2.2, 4.2);
      scene.add(fillLight);

      const floorGeo = new THREE.CircleGeometry(6, 64);
      const floorMat = new THREE.MeshStandardMaterial({
        color: "#1b1610",
        roughness: 0.32,
        metalness: 0.45,
      });
      const floor = new THREE.Mesh(floorGeo, floorMat);
      floor.rotation.x = -Math.PI / 2;
      floor.position.y = 0.035;
      scene.add(floor);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = true;
      controls.dampingFactor = 0.06;
      controls.enablePan = false;
      controls.minDistance = 2.6;
      controls.maxDistance = 8.5;
      controls.minPolarAngle = Math.PI * 0.12;
      controls.maxPolarAngle = Math.PI * 0.52;
      controls.autoRotate = autoRotateRef.current;
      controls.autoRotateSpeed = 1.3;
      controls.target.set(0, 1.95, 0);
      controls.update();
      controlsRef.current = controls;

      let categoryTex: THREE.CanvasTexture | null = null;
      let winnerNameTex: THREE.CanvasTexture | null = null;
      const loader = new GLTFLoader();

      const loadTrophy = async () => {
        if ("fonts" in document) {
          try {
            await Promise.all([
              document.fonts.load('600 32px "Montserrat"'),
              document.fonts.load('700 64px "Montserrat"'),
              document.fonts.load('800 96px "Montserrat"'),
            ]);
            await document.fonts.ready;
          } catch {
            // Proceed even if fonts report error
          }
        }
        if (disposed) return;

        loader.load(
          MODEL_URL,
          (gltf) => {
            if (disposed) return;

            const model = gltf.scene;

            // Keep 100% of the real 3D extruded BLOG AWARDS logo, equalizer, tagline, stars,
            // WINNER, and swoosh — strip ONLY the placeholder "RISING ARTIST OF THE YEAR" band.
            model.traverse((child) => {
              if (
                child instanceof THREE.Mesh &&
                (child.name === "Lettering_GoldLettering" || child.name === "Letter")
              ) {
                const clonedGeo = child.geometry.clone();
                stripPlaceholderCategoryBand(clonedGeo, 1.28, 1.58);
                child.geometry = clonedGeo;
              }
            });

            scene.add(model);

            // 1. Dynamic Category Name in the exact original category slot (cx=0.174, cy=1.418)
            categoryTex = createGoldTextPlateTexture(categoryName, {
              width: 1024,
              height: 360,
              maxLines: 2,
              maxFontSize: 96,
              minFontSize: 48,
              fontWeight: 700,
              tracking: 6,
            });
            const catPlane = new THREE.Mesh(
              new THREE.PlaneGeometry(0.62, 0.22),
              new THREE.MeshStandardMaterial({
                map: categoryTex,
                transparent: true,
                alphaTest: 0.04,
                metalness: 0.85,
                roughness: 0.22,
                side: THREE.FrontSide,
              }),
            );
            catPlane.position.set(0.174, 1.418, 0.119);
            model.add(catPlane);

            // 2. Dynamic Winner's Name right beneath the 3D WINNER + gold swoosh (cx=0.175, cy=0.84)
            winnerNameTex = createGoldTextPlateTexture(artistName, {
              width: 1024,
              height: 300,
              maxLines: 2,
              maxFontSize: 112,
              minFontSize: 54,
              fontWeight: 800,
              tracking: 7,
              bright: true,
            });
            const namePlane = new THREE.Mesh(
              new THREE.PlaneGeometry(0.64, 0.19),
              new THREE.MeshStandardMaterial({
                map: winnerNameTex,
                transparent: true,
                alphaTest: 0.04,
                metalness: 0.85,
                roughness: 0.2,
                side: THREE.FrontSide,
              }),
            );
            namePlane.position.set(0.175, 0.845, 0.119);
            model.add(namePlane);

            setLoading(false);
            setLoadError(null);
          },
          undefined,
          () => {
            if (disposed) return;
            setLoading(false);
            setLoadError("Could not load the 3D trophy model.");
          },
        );
      };

      void loadTrophy();

      const resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry || disposed) return;
        const w = Math.max(1, entry.contentRect.width);
        const h = Math.max(1, entry.contentRect.height);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      });
      resizeObserver.observe(container);

      const animate = () => {
        if (disposed) return;
        animId = window.requestAnimationFrame(animate);
        controls.update();
        renderer.render(scene, camera);
      };
      animate();

      return () => {
        disposed = true;
        window.cancelAnimationFrame(animId);
        resizeObserver.disconnect();
        controls.dispose();
        categoryTex?.dispose();
        winnerNameTex?.dispose();
        envTex.dispose();
        pmrem.dispose();
        floorGeo.dispose();
        floorMat.dispose();
        renderer.dispose();
      };
    }, [artistName, categoryName]);

    return (
      <div className="relative h-[430px] w-full overflow-hidden border border-gold/40 bg-[#0d0b08] md:h-[490px]">
        <div ref={containerRef} className="h-full w-full cursor-grab active:cursor-grabbing" />

        {loading ? (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0d0b08]/90 text-gold">
            <span className="font-display text-3xl uppercase tracking-wider">Loading 3D E-Award&hellip;</span>
            <span className="text-sm text-muted">Engraving {artistName}</span>
          </div>
        ) : null}

        {loadError ? (
          <div className="absolute inset-0 flex items-center justify-center bg-ground/90 p-6 text-center text-base text-orange">
            {loadError}
          </div>
        ) : null}

        {!loading && !loadError ? (
          <div className="pointer-events-none absolute bottom-3 left-3 bg-ground/75 px-2.5 py-1 text-xs font-semibold uppercase tracking-wider text-gold backdrop-blur-xs">
            Drag to rotate 360&deg; &middot; Scroll to zoom
          </div>
        ) : null}
      </div>
    );
  },
);
