import { defineConfig } from "vitepress";

// https://vitepress.dev/reference/site-config
export default defineConfig({
  title: "SMA Guide",
  base: "/sma-guide/",
  description: "Documentation for Stock Manager Advance",
  srcExclude: ["**/parts/**"],
  themeConfig: {
    // https://vitepress.dev/reference/default-theme-config
    logo: "/icon.svg",
    search: {
      provider: "local",
    },
    nav: [
      { text: "Home", link: "/" },
      { text: "SaaS/Cloud Version", link: "/saas-cloud-version/" },
      // { text: "Live Demo", link: "https://sma.tecdesk.top" },
      { text: "Support", link: "https://tecdiary.com/support" },
    ],

    sidebar: [
      {
        text: "Getting Started",
        collapsed: false,
        items: [
          { text: "Getting Ready", link: "/getting-started/" },
          {
            text: "Installation Guide",
            collapsed: false,
            items: [
              {
                text: "General Installation",
                link: "/getting-started/installation",
              },
              {
                text: "cPanel Installation",
                link: "/getting-started/installation-cpanel",
              },
              {
                text: "Forge/Ploi Installation",
                link: "/getting-started/installation-forge-ploi",
              },
              {
                text: "ViteVPS Installation",
                link: "/getting-started/installation-vitevps",
              },
            ],
          },
          { text: "Update Guide", link: "/getting-started/update" },
        ],
      },
      { text: "Hardware", link: "/hardware" },
      {
        text: "User Guide",
        collapsed: false,
        items: [
          { text: "Dashboard", link: "/guide/" },
          { text: "Point of Sale Module", link: "/guide/point-of-sale" },
          { text: "Restaurant", link: "/guide/restaurant" },
          { text: "Sales & Purchases", link: "/guide/sales-purchases" },
          { text: "Products", link: "/guide/products" },
          { text: "People", link: "/guide/people" },
          { text: "Service Bookings", link: "/guide/bookings" },
          { text: "Repairs", link: "/guide/repairs" },
          { text: "Accounting", link: "/guide/accounting" },
          {
            text: "HR & Payroll",
            collapsed: true,
            items: [
              { text: "Overview", link: "/guide/hr/" },
              { text: "Clock In/Out", link: "/guide/hr/clock-in-out" },
              { text: "Attendance Kiosk", link: "/guide/hr/attendance-kiosk" },
            ],
          },
          { text: "Shop (eCommerce) Module", link: "/guide/shop" },
          { text: "Reports", link: "/guide/reports" },
          { text: "Settings", link: "/guide/settings" },
          { text: "Payments", link: "/guide/payments" },
          { text: "Notifications", link: "/guide/notifications" },
          { text: "WhatsApp Notifications", link: "/guide/whatsapp" },
          {
            text: "Fiscal Services (e-Invoicing)",
            link: "/guide/fiscal-services",
          },
          { text: "REST API & MCP", link: "/guide/api-mcp" },
          {
            text: "iOS & macOS App",
            link: "/guide/apple-app/",
            collapsed: true,
            items: [
              { text: "Point of Sale", link: "/guide/apple-app/point-of-sale" },
              { text: "Admin", link: "/guide/apple-app/admin" },
            ],
          },
          {
            text: "Android App",
            link: "/guide/android-app/",
            collapsed: true,
            items: [
              {
                text: "Point of Sale",
                link: "/guide/android-app/point-of-sale",
              },
              { text: "Admin", link: "/guide/android-app/admin" },
            ],
          },
        ],
      },
      {
        text: "Integrations",
        collapsed: false,
        items: [
          { text: "QuickBooks Online", link: "/guide/integrations/quickbooks" },
          { text: "WooCommerce", link: "/guide/integrations/woocommerce" },
          {
            text: "Shipping Carriers",
            link: "/guide/integrations/shipping-carriers",
          },
          { text: "Plaid Banking", link: "/guide/integrations/plaid" },
        ],
      },
      {
        text: "Developer Guide",
        collapsed: false,
        items: [
          { text: "File & Folder Structure", link: "/developer/" },
          { text: "Backend (Laravel)", link: "/developer/backend" },
          { text: "Frontend (Vue.js)", link: "/developer/frontend" },
          { text: "Adding Language", link: "/developer/language" },
          { text: "API Reference", link: "/developer/api" },
          {
            text: "iOS & macOS App",
            link: "/developer/apple-app/",
            collapsed: true,
            items: [
              {
                text: "Architecture",
                link: "/developer/apple-app/architecture",
              },
              { text: "Rebranding", link: "/developer/apple-app/rebranding" },
              {
                text: "Localization",
                link: "/developer/apple-app/localization",
              },
              { text: "Deployment", link: "/developer/apple-app/deployment" },
            ],
          },
          {
            text: "Android App",
            link: "/developer/android-app/",
            collapsed: true,
            items: [
              {
                text: "Architecture",
                link: "/developer/android-app/architecture",
              },
              { text: "Rebranding", link: "/developer/android-app/rebranding" },
              {
                text: "Localization",
                link: "/developer/android-app/localization",
              },
              { text: "Deployment", link: "/developer/android-app/deployment" },
            ],
          },
          {
            text: "Integrations",
            collapsed: true,
            items: [
              {
                text: "QuickBooks",
                link: "/developer/integrations/quickbooks",
              },
              {
                text: "WooCommerce",
                link: "/developer/integrations/woocommerce",
              },
              {
                text: "Shipping Carriers",
                link: "/developer/integrations/shipping-carriers",
              },
              { text: "Plaid", link: "/developer/integrations/plaid" },
            ],
          },
        ],
      },
      { text: "FAQs", link: "/faqs" },
      { text: "Future Plans", link: "/future-plans" },
      {
        text: "SaaS/Cloud Version",
        collapsed: true,
        items: [
          { text: "Overview", link: "/saas-cloud-version/" },
          { text: "Installation", link: "/saas-cloud-version/installation" },
          { text: "Platform Admin", link: "/saas-cloud-version/admin" },
          {
            text: "Customer Workspaces",
            link: "/saas-cloud-version/workspaces",
          },
          {
            text: "Developer Reference",
            link: "/saas-cloud-version/developer",
          },
        ],
      },
    ],

    socialLinks: [
      // { icon: "github", link: "https://github.com/tecdiary/sma-guide" },
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 48 48"><path fill="currentColor" d="M8.136 45.956c3.271.266 8.463.544 15.864.544s12.593-.278 15.864-.544c3.288-.267 5.825-2.804 6.092-6.092c.266-3.271.544-8.463.544-15.864c0-3.71-.07-6.864-.173-9.5H1.673A244 244 0 0 0 1.5 24c0 7.401.278 12.593.544 15.864c.267 3.288 2.804 5.825 6.092 6.092"/><path fill="currentColor" fill-rule="evenodd" d="M1.815 11.5q.11-1.933.229-3.364c.267-3.288 2.804-5.825 6.092-6.092C11.407 1.778 16.599 1.5 24 1.5s12.593.278 15.864.544c3.288.267 5.825 2.804 6.092 6.092q.118 1.43.229 3.364zM7.5 7A1.5 1.5 0 0 1 9 5.5h2a1.5 1.5 0 0 1 0 3H9A1.5 1.5 0 0 1 7.5 7M17 5.5a1.5 1.5 0 0 0 0 3h2a1.5 1.5 0 0 0 0-3z" clip-rule="evenodd"/></svg>',
        },
        link: "https://sma.tecdesk.top",
      },
      {
        icon: {
          svg: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 20 20"><path fill="currentColor" fill-rule="evenodd" d="M6 5v1H4.667a1.75 1.75 0 0 0-1.743 1.598l-.826 9.5A1.75 1.75 0 0 0 3.84 19h12.32a1.75 1.75 0 0 0 1.743-1.902l-.826-9.5A1.75 1.75 0 0 0 15.333 6H14V5a4 4 0 0 0-8 0m4-2.5A2.5 2.5 0 0 0 7.5 5v1h5V5A2.5 2.5 0 0 0 10 2.5M7.5 10a2.5 2.5 0 0 0 5 0V8.75a.75.75 0 0 1 1.5 0V10a4 4 0 0 1-8 0V8.75a.75.75 0 0 1 1.5 0z" clip-rule="evenodd"/></svg>',
        },
        link: "https://tecdiary.net/products/stock-manager-advance-with-all-modules",
      },
    ],

    editLink: {
      pattern: "https://github.com/tecdiary/sma-guide/tree/main/:path",
      text: "Edit this page on GitHub",
    },
    // lastUpdated: true,
    lastUpdated: {
      text: "Updated at",
      formatOptions: {
        dateStyle: "full",
        timeStyle: "medium",
      },
    },
    externalLinkIcon: true,

    footer: {
      // message: 'Released under the MIT License.',
      copyright:
        "Copyright © " +
        new Date().getFullYear() +
        ' <a href="https://tecdiary.com/">Tecdiary IT Solutions</a>',
    },
  },
  markdown: {
    image: {
      // image lazy loading is disabled by default
      lazyLoading: true,
      fileTree: {
        icon: "simple", // 'simple' | 'colored'
      },
    },
  },
});
