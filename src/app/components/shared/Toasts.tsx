import { Toaster as Sonner, toast } from 'sonner';

// Mounted once in App.tsx. The shadcn wrapper in ui/ is not used: it pulls in
// next-themes and the CSS-variable palette, and this product has neither.
export function Toasts() {
  return (
    <Sonner
      // Bottom centre is the only edge with nothing pinned to it: the nav rail
      // holds the bottom left and the Dev Docs launcher the bottom right.
      position="bottom-center"
      toastOptions={{
        classNames: {
          toast: "!bg-white !border !border-[#e5e7eb] !rounded-xl !shadow-lg !font-['Cabin',sans-serif]",
          title: "!font-['Cabin',sans-serif] !font-medium !text-[13px] !text-[#0a2333]",
          description: "!font-['Cabin',sans-serif] !text-[12px] !text-[#6a7282]",
          success: '[&_[data-icon]]:!text-[#34d399]',
          error: '[&_[data-icon]]:!text-[#dc2626]',
        },
      }}
    />
  );
}

export { toast };
