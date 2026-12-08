import { Search } from "lucide-react";

import { humanize } from "@/lib/format";
import { JOB_TYPES } from "@/lib/validation";
import { Input, Select } from "@/components/ui/input";

/** Keyword, location and job type, all backed by the jobs API filters. */
export function HeroSearch() {
  return (
    <form
      action="/jobs"
      role="search"
      className="mt-8 w-full max-w-2xl rounded-lg border border-border bg-card p-2 shadow-soft"
    >
      <div className="grid gap-2">
        <div className="border-b border-border pb-2">
          <label htmlFor="hero-q" className="sr-only">
            Keyword
          </label>
          <Input
            id="hero-q"
            name="q"
            placeholder="Role, skill or company"
            className="h-11 border-transparent bg-transparent shadow-none hover:bg-muted/60 focus-visible:bg-card"
          />
        </div>
        <div className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_10.5rem_auto]">
          <div>
            <label htmlFor="hero-location" className="sr-only">
              Location
            </label>
            <Input
              id="hero-location"
              name="location"
              placeholder="City or remote"
              className="h-11 border-transparent bg-transparent shadow-none hover:bg-muted/60 focus-visible:bg-card"
            />
          </div>
          <div>
            <label htmlFor="hero-type" className="sr-only">
              Job type
            </label>
            <Select
              id="hero-type"
              name="jobType"
              defaultValue=""
              className="h-11 border-transparent bg-transparent shadow-none hover:bg-muted/60 focus-visible:bg-card"
            >
              <option value="">Any job type</option>
              {JOB_TYPES.map((type) => (
                <option key={type} value={type}>
                  {humanize(type)}
                </option>
              ))}
            </Select>
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors duration-150 hover:bg-primary/90 active:translate-y-px"
          >
            <Search className="size-4" aria-hidden />
            Search
          </button>
        </div>
      </div>
    </form>
  );
}
