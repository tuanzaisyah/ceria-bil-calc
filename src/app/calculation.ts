const GENERATION_RATE = 0.2703;
const CAPACITY_RATE = 0.0455;
const NETWORK_RATE = 0.1285;
const KWTBB_RATE = 0.016;

// [max kWh, incentive RM/kWh]
const INCENTIVE_TIERS = [
  [200, 0.25],
  [250, 0.245],
  [300, 0.225],
  [350, 0.21],
  [400, 0.17],
  [450, 0.145],
  [500, 0.12],
  [550, 0.105],
  [600, 0.09],
  [650, 0.075],
  [700, 0.055],
  [750, 0.045],
  [800, 0.04],
];

const round = (n: number) => Math.round(Number((n * 100).toFixed(6))) / 100;
const format = (n: number) => n.toFixed(2);

export function calculateBill(
  totalUsage: number,
  currentReading: number,
  previousReading: number,
) {
  const studioUsage = round(currentReading - previousReading);
  const mainUsage = round(totalUsage - studioUsage);

  if (studioUsage < 0 || mainUsage < 0) throw new Error("Bacaan tidak sah");
  if (totalUsage > 800) throw new Error("Hanya untuk 800 kWh ke bawah");

  const incentiveRate = INCENTIVE_TIERS.find(([max]) => totalUsage <= max)![1];

  // each array is [studio, main unit, total]
  const split = (studio: number, total: number) => [
    studio,
    round(total - studio),
    total,
  ];
  const charge = (rate: number) =>
    split(round(studioUsage * rate), round(totalUsage * rate));

  const generation = charge(GENERATION_RATE);
  const capacity = charge(CAPACITY_RATE);
  const network = charge(NETWORK_RATE);
  const incentive = charge(incentiveRate).map((n) => -n);
  const subtotal = generation.map((n, i) =>
    round(n + capacity[i] + network[i] + incentive[i]),
  );

  const kwtbbRate = totalUsage > 300 ? KWTBB_RATE : 0;
  const kwtbb = split(
    round(subtotal[0] * kwtbbRate),
    round(subtotal[2] * kwtbbRate),
  );
  const grandTotal = subtotal.map((n, i) => round(n + kwtbb[i]));

  const row = (label: string, values: number[]) => [
    label,
    ...values.map(format),
  ];
  const zero = [0, 0, 0];

  return {
    summary: ["Studio", "Main Unit", "Jumlah Keseluruhan"].map((label, i) => ({
      label,
      amount: format(grandTotal[i]),
    })),
    tables: [
      {
        title: "Bacaan Submeter",
        head: ["Perkara", "kWh"],
        rows: [
          ["Studio terkini", format(currentReading)],
          ["Studio bulan lepas", format(previousReading)],
          ["Penggunaan studio", format(studioUsage)],
          ["Jumlah penggunaan (bil TNB)", format(totalUsage)],
          ["Penggunaan unit utama", format(mainUsage)],
        ],
      },
      {
        title: "Pecahan Pengiraan Bil",
        head: ["Jenis Caj", "Studio", "Main Unit", "Jumlah"],
        rows: [
          row("Jumlah Penggunaan (kWh)", [studioUsage, mainUsage, totalUsage]),
          row("Tenaga", generation),
          row("AFA", zero),
          row("Kapasiti", capacity),
          row("Caj Rangkaian", network),
          row("Caj Peruncitan", zero),
          row("Insentif Cekap Tenaga", incentive),
          row("Caj Penggunaan Bulan Semasa", subtotal),
          row("Service Tax (8%)", zero),
          row("KWTBB (1.6%)", kwtbb),
          row("Caj Semasa", grandTotal),
        ],
      },
      {
        title: "Jumlah Bil Mengikut Unit",
        head: ["Unit", "Tanpa ST", "Dengan ST", "Jumlah (RM)"],
        rows: ["Studio", "Main Unit", "Jumlah Keseluruhan"].map((label, i) => [
          label,
          format(grandTotal[i]),
          "0.00",
          format(grandTotal[i]),
        ]),
      },
    ],
  };
}
