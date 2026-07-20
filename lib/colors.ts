export const categoryColors: Record<string, string> = {
  Study: "#3d7a6a",
  Career: "#5972b8",
  Personal: "#a76482",
  Health: "#bd7a3b",
  Other: "#7664a8",
};

export const colorForTask = (category: string, customColor?: string) =>
  customColor || categoryColors[category] || categoryColors.Other;
