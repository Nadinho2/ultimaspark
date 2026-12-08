import { formatDistanceToNow } from "date-fns";
import { Star } from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { PlaceholderNote } from "@/components/PlaceholderNote";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type { Testimonial } from "@/lib/supabase/types";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase() || "?";
}

/** The tutor's own name is not shown as a student result. */
function isOwnerName(name: string) {
  const normalized = name.trim().toLowerCase().replace(/\s+/g, " ");
  if (!normalized) return false;
  if (
    normalized.includes("nadinho") ||
    normalized.includes("nadinhonnamdi") ||
    normalized.includes("nadinhocrypto")
  ) {
    return true;
  }
  return normalized.includes("nnamdi") && normalized.includes("anuchie");
}

export const dynamic = "force-dynamic";

export default async function Testimonials() {
  let testimonials: Testimonial[] = [];

  try {
    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase
      .from("UltimaSparkAcademyTestimonial")
      .select("name, role, avatar_url, content, rating, created_at")
      .eq("status", "approved")
      .order("created_at", { ascending: false })
      .limit(6);

    if (!error && data) {
      testimonials = (data as Testimonial[]).filter((item) => !isOwnerName(item.name));
    }
  } catch {
    testimonials = [];
  }

  return (
    <section id="results" className="scroll-mt-24">
      <h2 className="text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
        Student results
      </h2>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-text-secondary">
        Only approved testimonials from the student list are shown. Names and quotes are not invented here.
      </p>

      {testimonials.length === 0 ? (
        <div className="mt-4">
          <PlaceholderNote>
            No approved student testimonial is ready to show. A quote that uses the tutor&apos;s own name is left off this page. Approve a real student testimonial in the admin, and add real project links when you have them.
          </PlaceholderNote>
        </div>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => {
            const initials = getInitials(item.name);
            const rating = typeof item.rating === "number" ? item.rating : 0;
            return (
              <Card
                key={`${item.name}-${item.created_at}`}
                className="border-border bg-surface p-4 shadow-sm"
              >
                <CardHeader className="p-0">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-11 w-11">
                      {item.avatar_url ? (
                        <AvatarImage src={item.avatar_url} alt="" />
                      ) : (
                        <AvatarFallback>{initials}</AvatarFallback>
                      )}
                    </Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-text-primary">{item.name}</p>
                      <p className="truncate text-sm text-text-secondary">{item.role ?? "Student"}</p>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-0 pt-3">
                  <p className="text-sm leading-relaxed text-text-primary">{item.content}</p>
                  <div className="mt-3 flex items-center gap-1" aria-label={`${rating} out of 5 stars`}>
                    {Array.from({ length: 5 }).map((_, index) => (
                      <Star
                        key={index}
                        className={`h-4 w-4 ${
                          index < rating ? "fill-current text-spark-ink" : "text-text-secondary"
                        }`}
                        aria-hidden
                      />
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-text-secondary">
                    Submitted {formatDistanceToNow(new Date(item.created_at), { addSuffix: true })}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </section>
  );
}
