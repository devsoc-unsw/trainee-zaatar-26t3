export type InviteDetails = {
  cohort: {
    id: string;
    name: string;
    description: string | null;
    createdAt: string;
  };
  type: "lead" | "trainee";
  expirationDate: string;
  uses: number;
  maxUses: number | null;
};

export type AcceptInviteResponse = {
  cohortId: string;
  role: "lead" | "trainee";
};
