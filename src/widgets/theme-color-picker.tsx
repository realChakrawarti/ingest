"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Lightbulb, Moon, Palette, Sun } from "lucide-react";

import { useTheme } from "next-themes";

import { Button } from "~/shared/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "~/shared/ui/dialog";
import {
  DEFAULT_OKLCH_COLOR,
  formatOklch,
  getAccentForeground,
  getMaxChroma,
  normalizeHue,
  parseOklch,
  RECENT_THEME_COLORS_STORAGE_KEY,
  THEME_ACCENT_STORAGE_KEY,
  type OklchColor,
} from "~/shared/utils/oklch";
import { cn } from "~/shared/utils/tailwind-merge";

const WHEEL_SIZE = 240;
const RECENT_COLOR_COUNT = 4;
const DEFAULT_COLOR = parseOklch(DEFAULT_OKLCH_COLOR) as OklchColor;

type ColorWheelProps = {
  color: OklchColor;
  onChange: (color: OklchColor) => void;
  onCommit: () => void;
};

function ColorWheel({ color, onChange, onCommit }: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pendingColorRef = useRef(color);
  const draggingRef = useRef(false);

  useEffect(() => {
    pendingColorRef.current = color;
  }, [color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");

    if (!canvas || !context) {
      return;
    }

    const pixelRatio = window.devicePixelRatio || 1;
    const center = WHEEL_SIZE / 2;
    const radius = center - 2;

    canvas.width = WHEEL_SIZE * pixelRatio;
    canvas.height = WHEEL_SIZE * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    const chromaLimits = Array.from({ length: 360 }, (_, hue) =>
      getMaxChroma(color.l, hue)
    );

    const getChromaLimit = (hue: number) => {
      const lowerHue = Math.floor(hue) % 360;
      const upperHue = (lowerHue + 1) % 360;
      const percentage = hue - Math.floor(hue);

      return (
        chromaLimits[lowerHue] * (1 - percentage) +
        chromaLimits[upperHue] * percentage
      );
    };

    context.save();
    context.beginPath();
    context.arc(center, center, radius, 0, Math.PI * 2);
    context.clip();

    for (let y = 0; y < WHEEL_SIZE; y += 2) {
      for (let x = 0; x < WHEEL_SIZE; x += 2) {
        const deltaX = x + 1 - center;
        const deltaY = y + 1 - center;
        const distance = Math.hypot(deltaX, deltaY);

        if (distance > radius) {
          continue;
        }

        const hue = normalizeWheelHue(deltaX, deltaY);
        const chroma = (distance / radius) * getChromaLimit(hue);

        context.fillStyle = `oklch(${color.l.toFixed(3)} ${chroma.toFixed(
          4
        )} ${hue.toFixed(1)})`;
        context.fillRect(x, y, 2, 2);
      }
    }

    context.restore();
  }, [color.l]);

  const updateFromPointer = useCallback(
    (event: React.PointerEvent<HTMLCanvasElement>) => {
      const canvas = canvasRef.current;

      if (!canvas) {
        return;
      }

      const bounds = canvas.getBoundingClientRect();
      const radius = Math.min(bounds.width, bounds.height) / 2 - 2;
      const deltaX = event.clientX - bounds.left - bounds.width / 2;
      const deltaY = event.clientY - bounds.top - bounds.height / 2;
      const distance = Math.min(Math.hypot(deltaX, deltaY), radius);
      const ratio = radius > 0 ? distance / radius : 0;
      const hue = normalizeWheelHue(deltaX, deltaY);
      const chroma = ratio * getMaxChroma(color.l, hue);
      const nextColor = { l: color.l, c: chroma, h: hue };

      pendingColorRef.current = nextColor;
      onChange(nextColor);
    },
    [color.l, onChange]
  );

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateFromPointer(event);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current && event.buttons === 0) {
      return;
    }

    updateFromPointer(event);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    updateFromPointer(event);
    draggingRef.current = false;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    onCommit();
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLCanvasElement>) => {
    const step = event.shiftKey ? 0.02 : 0.005;
    let nextColor = pendingColorRef.current;

    switch (event.key) {
      case "ArrowLeft":
        nextColor = {
          ...nextColor,
          h: normalizeHue(nextColor.h - (event.shiftKey ? 10 : 1)),
        };
        break;
      case "ArrowRight":
        nextColor = {
          ...nextColor,
          h: normalizeHue(nextColor.h + (event.shiftKey ? 10 : 1)),
        };
        break;
      case "ArrowUp":
        nextColor = {
          ...nextColor,
          c: Math.min(
            nextColor.c + step,
            getMaxChroma(nextColor.l, nextColor.h)
          ),
        };
        break;
      case "ArrowDown":
        nextColor = {
          ...nextColor,
          c: Math.max(nextColor.c - step, 0),
        };
        break;
      default:
        return;
    }

    event.preventDefault();
    pendingColorRef.current = nextColor;
    onChange(nextColor);
    onCommit();
  };

  const maxChroma = getMaxChroma(color.l, color.h);
  const markerRatio = maxChroma > 0 ? Math.min(color.c / maxChroma, 1) : 0;
  const markerAngle = ((color.h - 90) * Math.PI) / 180;
  const markerLeft = 50 + Math.cos(markerAngle) * markerRatio * 50;
  const markerTop = 50 + Math.sin(markerAngle) * markerRatio * 50;

  return (
    <div className="relative mx-auto aspect-square w-full max-w-60">
      <canvas
        ref={canvasRef}
        width={WHEEL_SIZE}
        height={WHEEL_SIZE}
        className="border-border/60 size-full touch-none rounded-full border shadow-sm"
        aria-label="Color wheel. Use arrow keys to adjust hue and chroma."
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          draggingRef.current = false;
          onCommit();
        }}
      />
      <span
        className="border-background ring-foreground/30 pointer-events-none absolute size-5 -translate-x-1/2 -translate-y-1/2 rounded-none border-2 shadow-md ring-1"
        style={{
          left: `${markerLeft}%`,
          top: `${markerTop}%`,
          backgroundColor: formatOklch(color),
        }}
      />
    </div>
  );
}

function normalizeWheelHue(deltaX: number, deltaY: number) {
  const angle = (Math.atan2(deltaY, deltaX) * 180) / Math.PI;
  return (angle + 90 + 360) % 360;
}

export default function ThemeColorPicker() {
  const { resolvedTheme, setTheme } = useTheme();
  const [color, setColor] = useState<OklchColor>(DEFAULT_COLOR);
  const [recentColors, setRecentColors] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const colorRef = useRef(color);
  const recentColorsRef = useRef<string[]>([]);

  useEffect(() => {
    try {
      const storedColor = window.localStorage.getItem(THEME_ACCENT_STORAGE_KEY);
      const parsedColor = storedColor ? parseOklch(storedColor) : null;

      if (parsedColor) {
        colorRef.current = parsedColor;
        setColor(parsedColor);
      }

      const storedRecentColors = window.localStorage.getItem(
        RECENT_THEME_COLORS_STORAGE_KEY
      );
      const parsedRecentColors = storedRecentColors
        ? (JSON.parse(storedRecentColors) as unknown)
        : [];

      if (Array.isArray(parsedRecentColors)) {
        const validRecentColors = parsedRecentColors
          .filter(
            (value): value is string =>
              typeof value === "string" && parseOklch(value) !== null
          )
          .slice(0, RECENT_COLOR_COUNT);

        recentColorsRef.current = validRecentColors;
        setRecentColors(validRecentColors);
      }
    } catch {
      // Storage can be unavailable in privacy-restricted browser contexts.
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const previousAccent = root.style.getPropertyValue("--theme-accent");
    const previousForeground = root.style.getPropertyValue(
      "--theme-accent-foreground"
    );
    const previousThemeAttribute = root.getAttribute("data-theme-accent");

    root.setAttribute("data-theme-accent", "true");

    return () => {
      if (previousAccent) {
        root.style.setProperty("--theme-accent", previousAccent);
      } else {
        root.style.removeProperty("--theme-accent");
      }

      if (previousForeground) {
        root.style.setProperty("--theme-accent-foreground", previousForeground);
      } else {
        root.style.removeProperty("--theme-accent-foreground");
      }

      if (previousThemeAttribute === null) {
        root.removeAttribute("data-theme-accent");
      } else {
        root.setAttribute("data-theme-accent", previousThemeAttribute);
      }
    };
  }, []);

  useEffect(() => {
    if (!ready) {
      return;
    }

    const root = document.documentElement;
    root.style.setProperty("--theme-accent", formatOklch(color));
    root.style.setProperty(
      "--theme-accent-foreground",
      getAccentForeground(color)
    );
  }, [color, ready]);

  const updateColor = useCallback((nextColor: OklchColor) => {
    const formattedColor = formatOklch(nextColor);
    const root = document.documentElement;

    colorRef.current = nextColor;
    setColor(nextColor);
    root.style.setProperty("--theme-accent", formattedColor);
    root.style.setProperty(
      "--theme-accent-foreground",
      getAccentForeground(nextColor)
    );

    try {
      window.localStorage.setItem(THEME_ACCENT_STORAGE_KEY, formattedColor);
    } catch {
      // Storage can be unavailable in privacy-restricted browser contexts.
    }
  }, []);

  const commitColor = useCallback(() => {
    const committedColor = formatOklch(colorRef.current);
    const nextColors = [
      committedColor,
      ...recentColorsRef.current.filter(
        (currentColor) =>
          formatOklch(parseOklch(currentColor)!) !== committedColor
      ),
    ].slice(0, RECENT_COLOR_COUNT);

    recentColorsRef.current = nextColors;
    setRecentColors(nextColors);

    try {
      window.localStorage.setItem(
        RECENT_THEME_COLORS_STORAGE_KEY,
        JSON.stringify(nextColors)
      );
    } catch {
      // Storage can be unavailable in privacy-restricted browser contexts.
    }
  }, []);

  const recentColorSlots = [
    ...recentColors,
    ...Array.from(
      { length: Math.max(0, RECENT_COLOR_COUNT - recentColors.length) },
      () => null
    ),
  ];

  return (
    <Dialog>
      <div className="flex w-full items-center gap-1">
        <DialogTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              className="hover:bg-primary/5 hover:text-primary/80 min-w-0 flex-1 justify-start px-2"
              aria-label="Open theme color picker"
            >
              <Palette className="mr-2 size-4" />
              <span className="tracking-wide">Theme</span>
            </Button>
          }
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          title={
            resolvedTheme === "dark"
              ? "Switch to light mode"
              : "Switch to dark mode"
          }
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          <Lightbulb className="size-4" />
        </Button>
      </div>
      <DialogContent className="max-h-[90vh] max-w-[28rem] overflow-y-auto p-5 sm:p-6">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Palette className="size-5" />
            Theme
          </DialogTitle>
          <DialogDescription>
            Choose an accent color. The entire application updates as you pick.
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-2" aria-label="Color scheme">
          <Button
            type="button"
            size="sm"
            variant={resolvedTheme === "light" ? "default" : "outline"}
            aria-pressed={resolvedTheme === "light"}
            onClick={() => setTheme("light")}
          >
            <Sun />
            Light
          </Button>
          <Button
            type="button"
            size="sm"
            variant={resolvedTheme === "dark" ? "default" : "outline"}
            aria-pressed={resolvedTheme === "dark"}
            onClick={() => setTheme("dark")}
          >
            <Moon />
            Dark
          </Button>
        </div>

        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1 space-y-2">
            <ColorWheel
              color={color}
              onChange={updateColor}
              onCommit={commitColor}
            />
            <p className="text-muted-foreground text-center text-xs">
              Drag to choose hue and chroma.
            </p>
          </div>
          <div className="flex w-11 shrink-0 flex-col items-center gap-2">
            <label htmlFor="theme-brightness" className="text-xs font-medium">
              Brightness
            </label>
            <input
              id="theme-brightness"
              type="range"
              min="0.2"
              max="0.8"
              step="0.01"
              value={color.l}
              className="accent-primary h-44 w-5 cursor-pointer"
              style={{
                accentColor: formatOklch(color),
                direction: "rtl",
                writingMode: "vertical-lr",
              }}
              onChange={(event) =>
                updateColor({ ...color, l: Number(event.target.value) })
              }
              onPointerUp={commitColor}
              onKeyUp={commitColor}
              onBlur={commitColor}
            />
            <span
              className="text-muted-foreground text-xs tabular-nums"
              aria-live="polite"
            >
              {Math.round(color.l * 100)}%
            </span>
          </div>
        </div>

        <section className="space-y-2" aria-labelledby="recent-theme-colors">
          <div>
            <h3 id="recent-theme-colors" className="text-sm font-medium">
              Recent colors
            </h3>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {recentColorSlots.map((recentColor, index) =>
              recentColor ? (
                <button
                  key={recentColor}
                  type="button"
                  className={cn(
                    "border-border hover:ring-primary/40 aspect-square w-full rounded-md border shadow-sm transition hover:ring-2 focus-visible:ring-primary focus-visible:ring-2 focus-visible:outline-none",
                    formatOklch(color) === recentColor && "ring-primary ring-2"
                  )}
                  style={{ backgroundColor: recentColor }}
                  aria-label={`Use recent color ${index + 1}`}
                  title="Use recent color"
                  onClick={() => {
                    const parsedColor = parseOklch(recentColor);

                    if (parsedColor) {
                      updateColor(parsedColor);
                      commitColor();
                    }
                  }}
                />
              ) : (
                <div
                  key={`empty-${index}`}
                  className="border-border/60 aspect-square w-full rounded-md border border-dashed"
                  aria-hidden="true"
                />
              )
            )}
          </div>
        </section>
      </DialogContent>
    </Dialog>
  );
}