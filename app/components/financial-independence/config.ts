export type FinancialIndependenceOption = {
  value: string;
  label: string;
  description: string;
};

export type FinancialIndependenceStep = {
  slug: string;
  tabLabel: string;
  title: string;
  summary: string;
  toolLabel: string;
  toolDescription: string;
  foundation?: boolean;
  toolComingSoon?: boolean;
  options: FinancialIndependenceOption[];
};

export const financialIndependenceSteps: FinancialIndependenceStep[] = [
  {
    slug: "intro",
    tabLabel: "Intro",
    title: "Financial Independence Roadmap",
    summary:
      "Move through the steps in order. Start with the budget, then build cash reserves, then choose a debt payoff strategy.",
    toolLabel: "Open roadmap page",
    toolDescription: "Use the roadmap page as a home base for the financial independence process.",
    options: [],
  },
  {
    slug: "budget",
    tabLabel: "Step 1",
    title: "Budget",
    summary:
      "Finish the budget before worrying about the other steps. It is the foundation of personal finance.",
    toolLabel: "Open budget page",
    toolDescription: "This page will become the workspace for budgeting tools and setup.",
    foundation: true,
    toolComingSoon: true,
    options: [],
  },
  {
    slug: "emergency-fund",
    tabLabel: "Step 2",
    title: "Emergency Fund",
    summary: "Choose the cash reserve target that matches how conservative you want to be.",
    toolLabel: "Open emergency fund tools",
    toolDescription: "This page will hold calculators and planning tools for your emergency fund goal.",
    options: [
      {
        value: "starter-1k",
        label: "$1k",
        description: "A starter emergency fund for immediate surprises while you keep moving through the plan.",
      },
      {
        value: "three-months",
        label: "3 months of expenses",
        description: "A moderate cash buffer for job changes, repairs, or short disruptions in income.",
      },
      {
        value: "six-months",
        label: "6 months of expenses",
        description: "A larger reserve for households that want more stability or have less predictable income.",
      },
    ],
  },
  {
    slug: "debt-paydown",
    tabLabel: "Step 3",
    title: "Debt Paydown",
    summary: "Pick the payoff method that best matches how you want to trade off math and momentum.",
    toolLabel: "Open debt paydown tools",
    toolDescription: "This page will become the workspace for debt organization and payoff tools.",
    options: [
      {
        value: "debt-snowball",
        label: "Debt snowball",
        description: "Pay smallest balances first to create quick wins and build momentum.",
      },
      {
        value: "highest-rate",
        label: "Highest rate",
        description: "Pay the highest APR first to minimize interest cost over time.",
      },
      {
        value: "highest-interest-growth",
        label: "Highest interest growth",
        description: "Target the balance creating the fastest dollar growth in interest charges.",
      },
    ],
  },
];

export const findFinancialIndependenceStep = (slug: string) =>
  financialIndependenceSteps.find((step) => step.slug === slug);

export const selectableFinancialIndependenceSteps = financialIndependenceSteps.filter(
  (step) => step.options.length > 0,
);