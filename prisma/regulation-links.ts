/** Mencocokkan teks landasan regulasi sebuah program dengan baris Regulation. Dipakai seed dan pembaruan konten. */
export function matchRegulationIds(
  text: string,
  regs: Array<{ id: string; code: string; title: string }>
): string[] {
  const lower = text.toLowerCase();
  const matched: string[] = [];
  const patterns: Array<[RegExp, string[]]> = [
    [/pojk\s*17\/2026|\brbb\b/i, ["pojk 17/2026"]],
    [/pojk\s*17\/2023|seojk\s*14\/2025|tata kelola bank/i, ["pojk 17/2023"]],
    [/pojk\s*12\/2024|anti.?fraud/i, ["pojk 12/2024"]],
    [/pojk\s*1\/pojk\.03\/2019/i, ["pojk 1/pojk.03/2019"]],
    [/pojk\s*46\/pojk\.03\/2017/i, ["pojk 46/pojk.03/2017"]],
    [/pojk\s*15\/2024/i, ["pojk 15/2024"]],
    [/pojk\s*19\/2024/i, ["pojk 19/2024"]],
    [/pojk\s*20\/2024/i, ["pojk 20/2024"]],
    [/pojk\s*8\/2023|apu|ppt|pppspm/i, ["pojk 8/2023"]],
    [/pojk\s*22\/2023|pelindungan konsumen|market conduct/i, ["pojk 22/2023"]],
    [/pojk\s*24\/2025|dormant|pengelolaan rekening/i, ["pojk 24/2025"]],
    [/pojk\s*18\/2025|transparansi.*publikasi/i, ["pojk 18/2025"]],
    [/pojk\s*11\/2022|padk.*ti|ptibu/i, ["pojk 11/2022"]],
    [/seojk\s*29\/|ketahanan.*siber|maturitas siber/i, ["seojk 29/"]],
    [/pojk\s*51\/|rakb|keuangan berkelanjutan/i, ["pojk 51/"]],
    [/pojk\s*2\/2024|pojk\s*12\/2023|syariah|dsn/i, ["pojk 2/2024"]],
    [/uu\s*27\/2022|\bpdp\b|data pribadi/i, ["uu 27/2022"]],
    [/uu\s*1\/2022|hkpd|permendagri\s*79|kkpd/i, ["uu 1/2022"]],
    [/uu\s*4\/2023|uu\s*4\/2026|p2sk/i, ["uu 4/2023"]],
    [/rp3i/i, ["rp3i 2026-2030"]],
    [/roadmap.*bpd/i, ["roadmap penguatan bpd"]],
    [/\bcrms\b/i, ["panduan crms"]],
    [/tata kelola.*ai|kecerdasan artifisial/i, ["tata kelola kecerdasan artifisial"]],
    [/\btkbi\b|taksonomi/i, ["tkbi versi 3"]],
    [/\bbspi\b|qris|bi-fast|sistem pembayaran/i, ["blueprint sistem pembayaran"]],
    [/pspk|ifrs\s*s1|ifrs\s*s2/i, ["pspk 1 & pspk 2"]],
    [/psak\s*109|psak\s*71|\bckpn\b|\becl\b/i, ["psak 109"]],
    [/global internal audit|gias|\biia\b/i, ["global internal audit"]],
    [/basel|bcbs|irrbb|\blcr\b|\bnsfr\b/i, ["basel/bcbs"]],
    [/iso\s*31000|iso\s*27001|iso\s*22301|iso\s*42001|nist|coso|icofr/i, ["iso 31000"]],
    [/pcaf|ghg|ifc/i, ["pcaf"]],
  ];

  for (const [regex, titleNeedles] of patterns) {
    if (regex.test(lower)) {
      for (const reg of regs) {
        if (titleNeedles.some((n) => reg.title.toLowerCase().includes(n)) && !matched.includes(reg.id)) {
          matched.push(reg.id);
        }
      }
    }
  }
  return matched;
}
