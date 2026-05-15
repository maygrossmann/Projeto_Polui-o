import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      screens: {
        xs: "360px",  // 5" phones (iPhone SE, Galaxy A10)
        sm: "390px",  // 5.7" phones (iPhone 12/13)
        md: "768px",  // Tablets
        lg: "1024px", // Desktops
      },
      spacing: {
        "screen-2/3": "66.666667vh",
      },
    },
  },
};

export default config;
