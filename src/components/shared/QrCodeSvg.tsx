import QRCode from "qrcode";

export async function QrCodeSvg({
  value,
  size = 132,
  label,
}: {
  value: string;
  size?: number;
  label: string;
}) {
  const svg = await QRCode.toString(value, {
    type: "svg",
    margin: 1,
    width: size,
    color: {
      dark: "#10243D",
      light: "#FFFFFF",
    },
  });

  return (
    <div className="inline-flex flex-col items-center rounded-xl border border-[var(--border-subtle)] bg-white p-2.5 shadow-sm">
      <div
        role="img"
        aria-label={label}
        className="overflow-hidden rounded-md"
        style={{ width: size, height: size }}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      <span className="mt-1.5 text-[11px] font-semibold text-[#10243D]">{label}</span>
    </div>
  );
}
