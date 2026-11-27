import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: { extend: { colors: { coal: "#14110F", panel: "#1E1A17", line: "#332C27", cream: "#F6EFE7", ember: "#FF6A1A", mint: "#5FD3A5", gold: "#FFB84D", violet: "#8B7CFF" } } },
  plugins: [],
};
export default config;
