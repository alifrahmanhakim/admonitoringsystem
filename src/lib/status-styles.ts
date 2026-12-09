import type { ForeignAuthority, ImsisStatus } from "./sop-types";

export function getStatusToken(status: ImsisStatus): {
  bg: string;
  text: string;
  border: string;
  shortLabel: string;
} {
  switch (status) {
    case "Diterbitkan":
      return {
        bg: "bg-[#E8F0F9]",
        text: "text-[#174B87]",
        border: "border-[#174B87]",
        shortLabel: "Diterbitkan",
      };
    case "Ditandatangani":
    case "Diadopsi":
    case "Diverifikasi":
      return {
        bg: "bg-[#EAF4EF]",
        text: "text-[#1A5C41]",
        border: "border-[#B6D9C7]",
        shortLabel: status,
      };
    case "Dalam evaluasi":
    case "Konsep AD":
      return {
        bg: "bg-[#FBF3E6]",
        text: "text-[#8C500F]",
        border: "border-[#E6CEA5]",
        shortLabel: status,
      };
    case "Ditutup":
      return {
        bg: "bg-[#ECEEF1]",
        text: "text-[#4C5562]",
        border: "border-[#C8CDD5]",
        shortLabel: "Ditutup",
      };
    case "Pengumpulan":
      return {
        bg: "bg-[#F7F6F2]",
        text: "text-[#5A6270]",
        border: "border-[#C4C0B6]",
        shortLabel: "Tahap 1 · Pengumpulan",
      };
    case "Didisposisi":
    case "Diterima":
    default:
      return {
        bg: "bg-[#F3F2ED]",
        text: "text-[#38404D]",
        border: "border-[#D2CFC6]",
        shortLabel: status,
      };
  }
}

export function getAuthorityLabel(authority: ForeignAuthority): string {
  switch (authority) {
    case "FAA":
      return "FAA · US";
    case "EASA":
      return "EASA · EU";
    case "ANAC":
      return "ANAC · BR";
    case "CAAC":
      return "CAAC · CN";
    case "TCCA":
      return "TCCA · CA";
  }
}

export function getStepProgressPercent(step: number, status: ImsisStatus): number {
  if (status === "Ditutup") return 100;
  return Math.round((step / 9) * 100);
}
