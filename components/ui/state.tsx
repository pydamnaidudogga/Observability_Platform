import { Card } from "@/components/ui/card";
export function EmptyState({ title, body }: { title: string; body: string }) {
  return <Card className="border-dashed"><h3 className="text-lg font-semibold">{title}</h3><p className="mt-2 text-sm text-slate-400">{body}</p></Card>;
}
export function ErrorState({ title, body }: { title: string; body: string }) {
  return <Card className="border-rose-900 bg-rose-950/30"><h3 className="text-lg font-semibold text-rose-200">{title}</h3><p className="mt-2 text-sm text-rose-300/80">{body}</p></Card>;
}
