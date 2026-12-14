export type PortfolioControls = {
  show_independent_projects: boolean;
  show_terminal: boolean;
  contact_open: boolean;
  availability_text: string;
  announcement_banner: string;
};

export const DEFAULT_PORTFOLIO_CONTROLS: PortfolioControls = {
  show_independent_projects: true,
  show_terminal: true,
  contact_open: true,
  availability_text: 'SOC Analyst L1 · Open for Opportunities',
  announcement_banner: '',
};
