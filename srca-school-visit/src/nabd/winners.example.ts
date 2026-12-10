// Template for winners.ts (git-ignored: it holds staff names). Copy to winners.ts and fill in.
export type Winner = {name: string; sector: string; pts: number};
export type MonthResult = {
  month: string;
  nabd: Winner[]; // 1st, 2nd, 3rd
  tadakhul: Winner[]; // 1st, 2nd, 3rd
  sectors: {sector: string; name: string; pts: number}[]; // top champion of each sector
  leader: {sector: string; score: number};
};

export const RESULTS: MonthResult[] = [
  {
    month: 'سبتمبر',
    nabd: [
      {name: 'اسم المسعف', sector: 'السلام', pts: 624},
      {name: 'اسم المسعف', sector: 'المركزية', pts: 616},
      {name: 'اسم المسعف', sector: 'المركزية', pts: 610},
    ],
    tadakhul: [
      {name: 'اسم المسعف', sector: 'المسجد النبوي', pts: 617},
      {name: 'اسم المسعف', sector: 'أحد', pts: 467},
      {name: 'اسم المسعف', sector: 'أحد', pts: 367},
    ],
    sectors: [
      {sector: 'أحد', name: 'اسم المسعف', pts: 371},
      {sector: 'السلام', name: 'اسم المسعف', pts: 423},
      {sector: 'المسجد النبوي', name: 'اسم المسعف', pts: 250},
      {sector: 'المركزية', name: 'اسم المسعف', pts: 549},
    ],
    leader: {sector: 'المسجد النبوي', score: 40.2},
  },
  {
    month: 'أكتوبر',
    nabd: [
      {name: 'اسم المسعف', sector: 'المركزية', pts: 991},
      {name: 'اسم المسعف', sector: 'المركزية', pts: 587},
      {name: 'اسم المسعف', sector: 'أحد', pts: 544},
    ],
    tadakhul: [
      {name: 'اسم المسعف', sector: 'أحد', pts: 843},
      {name: 'اسم المسعف', sector: 'أحد', pts: 757},
      {name: 'اسم المسعف', sector: 'السلام', pts: 565},
    ],
    sectors: [
      {sector: 'أحد', name: 'اسم المسعف', pts: 544},
      {sector: 'السلام', name: 'اسم المسعف', pts: 300},
      {sector: 'المسجد النبوي', name: 'اسم المسعف', pts: 459},
      {sector: 'المركزية', name: 'اسم المسعف', pts: 991},
    ],
    leader: {sector: 'المسجد النبوي', score: 44.9},
  },
  {
    month: 'نوفمبر',
    nabd: [
      {name: 'اسم المسعف', sector: 'المركزية', pts: 845},
      {name: 'اسم المسعف', sector: 'المركزية', pts: 739},
      {name: 'اسم المسعف', sector: 'المركزية', pts: 609},
    ],
    tadakhul: [
      {name: 'اسم المسعف', sector: 'السلام', pts: 796},
      {name: 'اسم المسعف', sector: 'أحد', pts: 558},
      {name: 'اسم المسعف', sector: 'أحد', pts: 558},
    ],
    sectors: [
      {sector: 'أحد', name: 'اسم المسعف', pts: 413},
      {sector: 'السلام', name: 'اسم المسعف', pts: 377},
      {sector: 'المسجد النبوي', name: 'اسم المسعف', pts: 454},
      {sector: 'المركزية', name: 'اسم المسعف', pts: 845},
    ],
    leader: {sector: 'المسجد النبوي', score: 40.6},
  },
];
