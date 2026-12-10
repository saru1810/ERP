import { FOOTER_TEXT } from "@/lib/constants";

export function AppFooter() {
  return (
    <footer className="mt-auto border-t bg-white py-5 text-center text-xs text-slate-500">
      {FOOTER_TEXT}
    </footer>
  );
}