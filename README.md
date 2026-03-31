# Metrics Dashboard

A beautiful, modern SvelteKit dashboard for visualizing scraper and CRM conversion metrics with interactive graphs and charts.

## Features

- 📊 **6 Interactive Visualizations**
  - Hero stats cards with count-up animations
  - Conversion funnel chart
  - Conversion rate doughnut chart
  - Review status distribution
  - Growth trend line chart
  - Weekly average comparison

- 🎨 **Modern Design**
  - Gradient backgrounds
  - Smooth animations
  - Dark mode support
  - Responsive layout (mobile, tablet, desktop)
  - Hover effects and transitions

- ⚡ **Performance**
  - Lazy-loaded charts
  - Optimized rendering
  - Skeleton loaders
  - Error handling

## Getting Started

### Prerequisites

- Node.js 18+ and npm

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

3. Open your browser and navigate to:
```
http://localhost:5173/dashboard
```

## Project Structure

```
├── src/
│   ├── routes/
│   │   ├── dashboard/
│   │   │   └── +page.svelte    # Main dashboard page
│   │   ├── +layout.svelte       # Root layout
│   │   └── +page.svelte         # Home page (redirects to dashboard)
│   ├── app.css                  # Global styles with TailwindCSS
│   └── app.html                 # HTML template
├── package.json
├── svelte.config.js
├── tailwind.config.js
└── vite.config.js
```

## Technologies Used

- **SvelteKit** - Framework
- **TailwindCSS** - Styling
- **Chart.js** - Chart library
- **TypeScript** - Type safety

## Dashboard Metrics

The dashboard displays:

- **Total Deals**: 45,000+ deals in database
- **Last 30 Days**: 13,000 deals added
- **Weekly Average**: 3,250 deals/week
- **Data Sources**: 80 unique sources
- **Conversion Metrics**: Funnel visualization showing sourced → pipeline → CRM → discarded
- **Review Status**: Breakdown of unreviewed, tracked, disqualified, and requested deals
- **Growth Trends**: 30-day trend visualization
- **Weekly Comparison**: Current week vs previous weeks

## Customization

### Updating Data

Edit the `stats` object in `/src/routes/dashboard/+page.svelte`:

```javascript
let stats = {
  totalDeals: 45000,
  // ... update values here
};
```

### API Integration

Replace the simulated data fetch in `onMount` with your actual API call:

```javascript
onMount(async () => {
  try {
    const response = await fetch('/api/dashboard');
    stats = await response.json();
    // ... rest of initialization
  } catch (err) {
    error = 'Failed to load dashboard data';
  }
});
```

### Styling

Modify colors in `tailwind.config.js` or update the gradient classes in the component.

## Build for Production

```bash
npm run build
npm run preview
```

## License

MIT

