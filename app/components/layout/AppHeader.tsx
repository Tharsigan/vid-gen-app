import { Badge } from "../ui/Badge";
import { ThemeToggle } from "../theme/ThemeToggle";

export function AppHeader() {
  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-semibold tracking-tight text-text-heading sm:text-3xl">
            Ad → Video Generator
          </h1>
          <Badge pulse>AI Engine Active</Badge>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-text-secondary">
          Transform static ads into cinematic vertical video with AI-powered
          scenes and emotionally matched background music.
        </p>
      </div>
      <div className="flex shrink-0 items-center justify-end">
        <ThemeToggle />
      </div>
    </header>
  );
}
