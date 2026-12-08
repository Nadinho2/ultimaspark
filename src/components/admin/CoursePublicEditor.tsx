"use client";

import { useState } from "react";
import { updateCourse } from "@/app/actions/admin";
import type { Course, CourseFaqItem } from "@/lib/courses";
import type { Coach } from "@/lib/coaches";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function CoursePublicEditor({
  course,
  coaches,
  onSaved,
  onError,
}: {
  course: Course;
  coaches: Coach[];
  onSaved: () => Promise<void>;
  onError: (message: string) => void;
}) {
  const [summary, setSummary] = useState(course.summary ?? "");
  const [category, setCategory] = useState(course.category ?? "");
  const [level, setLevel] = useState(course.level ?? "");
  const [duration, setDuration] = useState(course.duration ?? "");
  const [format, setFormat] = useState(course.format ?? "");
  const [schedule, setSchedule] = useState(course.schedule ?? "");
  const [priceGroup, setPriceGroup] = useState(course.priceGroupNgn ? String(course.priceGroupNgn) : "");
  const [priceOne, setPriceOne] = useState(course.priceOneOnOneNgn ? String(course.priceOneOnOneNgn) : "");
  const [groupOn, setGroupOn] = useState(course.groupEnabled === true);
  const [oneOn, setOneOn] = useState(course.oneOnOneEnabled === true);
  const [selfPaced, setSelfPaced] = useState(course.selfPacedEnabled === true);
  const [priceSelf, setPriceSelf] = useState(course.priceSelfPacedNgn ? String(course.priceSelfPacedNgn) : "");
  const [cover, setCover] = useState(course.coverImageUrl ?? "");
  const [featured, setFeatured] = useState(course.featured === true);
  const [published, setPublished] = useState(course.published !== false);
  const [order, setOrder] = useState(String(course.displayOrder ?? 100));
  const [coachId, setCoachId] = useState(course.coachId ?? "");
  const [audience, setAudience] = useState(course.audience ?? "");
  const [outcomes, setOutcomes] = useState((course.outcomes ?? []).join("\n"));
  const [faq, setFaq] = useState<CourseFaqItem[]>(course.faq?.length ? course.faq : [{ q: "", a: "" }]);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const fd = new FormData();
    fd.append("marketing", "1");
    fd.append("originalSlug", course.slug);
    fd.append("title", course.title);
    fd.append("slug", course.slug);
    fd.append("description", course.description);
    fd.append("weeks", String(course.weeks));
    fd.append("summary", summary);
    fd.append("category", category);
    fd.append("level", level);
    fd.append("duration", duration);
    fd.append("format", format);
    fd.append("schedule", schedule);
    fd.append("priceGroupNgn", priceGroup);
    fd.append("priceOneOnOneNgn", priceOne);
    fd.append("priceSelfPacedNgn", priceSelf);
    if (selfPaced) fd.append("selfPacedEnabled", "on");
    if (groupOn) fd.append("groupEnabled", "on");
    if (oneOn) fd.append("oneOnOneEnabled", "on");
    fd.append("coverImageUrl", cover);
    fd.append("displayOrder", order);
    fd.append("coachId", coachId);
    fd.append("audience", audience);
    fd.append("outcomes", outcomes);
    fd.append("faq", JSON.stringify(faq.filter((item) => item.q.trim() && item.a.trim())));
    if (featured) fd.append("featured", "on");
    if (published) fd.append("published", "on");
    const result = await updateCourse(fd);
    setSaving(false);
    if (!result.success) {
      onError(result.error ?? "Could not save the public page.");
      return;
    }
    await onSaved();
  };

  return (
    <div className="space-y-2 rounded-md border border-primary/20 bg-bg/40 p-3">
      <p className="text-sm font-semibold text-text-primary">Public catalogue</p>
      <p className="text-[11px] leading-relaxed text-text-secondary">
        These fields power the homepage and the course page. Leave a price blank if that option is not offered. A new course shows on /courses when Published is on, and on the homepage when Featured is on.
      </p>
      <Input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="One-line summary" className="bg-surface text-sm" />
      <div className="grid gap-2 sm:grid-cols-2">
        <Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" className="bg-surface text-sm" />
        <Input value={level} onChange={(e) => setLevel(e.target.value)} placeholder="Level" className="bg-surface text-sm" />
        <Input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Duration, e.g. 6 weeks" className="bg-surface text-sm" />
        <Input value={format} onChange={(e) => setFormat(e.target.value)} placeholder="Format, e.g. Live class" className="bg-surface text-sm" />
      </div>
      <Input value={schedule} onChange={(e) => setSchedule(e.target.value)} placeholder="Schedule" className="bg-surface text-sm" />
      <div className="grid gap-2 sm:grid-cols-2">
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={selfPaced} onChange={(e) => setSelfPaced(e.target.checked)} />
          Self-paced
        </label>
        <Input value={priceSelf} onChange={(e) => setPriceSelf(e.target.value)} placeholder="Self-paced price in naira" inputMode="numeric" className="bg-surface text-sm" />
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={groupOn} onChange={(e) => setGroupOn(e.target.checked)} />
          Group cohort
        </label>
        <Input value={priceGroup} onChange={(e) => setPriceGroup(e.target.value)} placeholder="Group price in naira" inputMode="numeric" className="bg-surface text-sm" />
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={oneOn} onChange={(e) => setOneOn(e.target.checked)} />
          One-on-one
        </label>
        <Input value={priceOne} onChange={(e) => setPriceOne(e.target.value)} placeholder="One-on-one price in naira" inputMode="numeric" className="bg-surface text-sm" />
      </div>
      <Input value={cover} onChange={(e) => setCover(e.target.value)} placeholder="Cover image URL (optional)" className="bg-surface text-sm" />
      <label className="block text-xs font-semibold text-text-primary">
        Coach
        <select value={coachId} onChange={(e) => setCoachId(e.target.value)} className="mt-1 h-9 w-full rounded-md border border-border bg-surface px-2 text-sm">
          <option value="">No coach yet</option>
          {coaches.map((coach) => (
            <option key={coach.id} value={coach.id}>
              {coach.name}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-2 sm:grid-cols-3">
        <Input value={order} onChange={(e) => setOrder(e.target.value)} placeholder="Display order" className="bg-surface text-sm" />
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
          Featured on homepage
        </label>
        <label className="flex items-center gap-2 text-sm text-text-primary">
          <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Published
        </label>
      </div>
      <textarea value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Who it is for" className="min-h-16 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm" />
      <textarea value={outcomes} onChange={(e) => setOutcomes(e.target.value)} placeholder="Outcomes, one per line" className="min-h-20 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm" />
      <div className="space-y-2">
        <p className="text-xs font-semibold text-text-primary">Questions</p>
        {faq.map((item, index) => (
          <div key={index} className="grid gap-2">
            <Input
              value={item.q}
              placeholder="Question"
              onChange={(e) => setFaq((prev) => prev.map((row, i) => (i === index ? { ...row, q: e.target.value } : row)))}
              className="bg-surface text-sm"
            />
            <textarea
              value={item.a}
              placeholder="Answer"
              onChange={(e) => setFaq((prev) => prev.map((row, i) => (i === index ? { ...row, a: e.target.value } : row)))}
              className="min-h-14 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
            />
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" onClick={() => setFaq((prev) => [...prev, { q: "", a: "" }])}>
          Add question
        </Button>
      </div>
      <Button type="button" size="sm" disabled={saving} onClick={() => void save()} className="bg-primary text-white">
        {saving ? "Saving…" : "Save public page"}
      </Button>
    </div>
  );
}
