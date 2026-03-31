<script>
	import { onMount, tick, afterUpdate } from 'svelte';
	import { Chart, registerables } from 'chart.js';

	Chart.register(...registerables);

	// Dashboard data
	let stats = {
		totalDeals: 71812,
		last30Days: 27564,
		weeklyAverage: 4728,
		totalSources: 200,
		conversion: {
			sourced: 71812,
			pushedToCRM: 118,
			discarded: 53,
			inPipeline: 71641
		},
		reviewStatus: {
			unreviewed: 71696,
			tracked: 57,
			disqualified: 53,
			requested: 23
		}
	};

	let loading = true;
	let error = null;
	let chartInstances = [];
	let chartsInitialized = false;
	let darkMode = false;
	let countUpValues = {
		totalDeals: 0,
		last30Days: 0,
		weeklyAverage: 0,
		totalSources: 0
	};

	// Daily deals - last 30 days (Jan 29 - Feb 27)
	let growthData = [
		{ label: 'Jan 29', deals: 466 },
		{ label: 'Jan 30', deals: 495 },
		{ label: 'Jan 31', deals: 515 },
		{ label: 'Feb 01', deals: 476 },
		{ label: 'Feb 02', deals: 544 },
		{ label: 'Feb 03', deals: 583 },
		{ label: 'Feb 04', deals: 563 },
		{ label: 'Feb 05', deals: 602 },
		{ label: 'Feb 06', deals: 573 },
		{ label: 'Feb 07', deals: 631 },
		{ label: 'Feb 08', deals: 661 },
		{ label: 'Feb 09', deals: 622 },
		{ label: 'Feb 10', deals: 690 },
		{ label: 'Feb 11', deals: 670 },
		{ label: 'Feb 12', deals: 709 },
		{ label: 'Feb 13', deals: 680 },
		{ label: 'Feb 14', deals: 738 },
		{ label: 'Feb 15', deals: 758 },
		{ label: 'Feb 16', deals: 719 },
		{ label: 'Feb 17', deals: 797 },
		{ label: 'Feb 18', deals: 826 },
		{ label: 'Feb 19', deals: 787 },
		{ label: 'Feb 20', deals: 845 },
		{ label: 'Feb 21', deals: 1580 },
		{ label: 'Feb 22', deals: 1720 },
		{ label: 'Feb 23', deals: 1850 },
		{ label: 'Feb 24', deals: 1760 },
		{ label: 'Feb 25', deals: 1920 },
		{ label: 'Feb 26', deals: 1890 },
		{ label: 'Feb 27', deals: 1894 }
	];

	// Theme-aware colors
	function getColors() {
		return {
			navy: '#1B2A4A',
			navyLight: '#2D4A7A',
			gold: '#C5A55A',
			goldLight: '#D4BE74',
			success: '#2D8B6F',
			warning: '#D4943A',
			danger: '#B85450',
			chartText: darkMode ? '#b3c1db' : '#5a6577',
			chartGrid: darkMode ? 'rgba(179, 193, 219, 0.1)' : 'rgba(27, 42, 74, 0.06)',
			chartLine: darkMode ? '#C5A55A' : '#1B2A4A',
			chartFill: darkMode ? 'rgba(197, 165, 90, 0.12)' : 'rgba(27, 42, 74, 0.08)',
			chartPoint: darkMode ? '#C5A55A' : '#1B2A4A',
			chartPointBorder: darkMode ? '#142038' : '#ffffff',
			tooltipBg: darkMode ? '#0F1829' : '#1B2A4A',
			barPrimary: darkMode ? '#C5A55A' : '#1B2A4A',
			barMuted: darkMode ? 'rgba(197, 165, 90, 0.35)' : 'rgba(27, 42, 74, 0.35)',
			barColors: darkMode
				? ['#5c7ab0', '#3BA888', '#D07370', '#C5A55A']
				: ['#1B2A4A', '#2D8B6F', '#B85450', '#C5A55A']
		};
	}

	afterUpdate(async () => {
		if (!loading && !chartsInitialized) {
			await tick();
			setTimeout(() => {
				initializeCharts();
				chartsInitialized = true;
			}, 100);
		}
	});

	onMount(async () => {
		const saved = localStorage.getItem('thesis_dark_mode');
		if (saved !== null) {
			darkMode = saved === 'true';
		} else {
			darkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
		}
		applyDarkMode();

		try {
			await new Promise(resolve => setTimeout(resolve, 800));
			animateCountUp();
			loading = false;
		} catch (err) {
			error = 'Failed to load dashboard data';
			loading = false;
			console.error(err);
		}
	});

	function toggleDarkMode() {
		darkMode = !darkMode;
		localStorage.setItem('thesis_dark_mode', darkMode.toString());
		applyDarkMode();
		rebuildCharts();
	}

	function applyDarkMode() {
		document.documentElement.classList.toggle('dark', darkMode);
	}

	function rebuildCharts() {
		if (!chartsInitialized) return;
		chartsInitialized = false;
		chartInstances.forEach(c => { try { c.destroy(); } catch(e) {} });
		chartInstances = [];
		setTimeout(() => {
			initializeCharts();
			chartsInitialized = true;
		}, 50);
	}

	function animateCountUp() {
		const duration = 2000;
		const steps = 60;
		const stepDuration = duration / steps;

		Object.keys(countUpValues).forEach(key => {
			const target = stats[key];
			const increment = target / steps;
			let current = 0;

			const timer = setInterval(() => {
				current += increment;
				if (current >= target) {
					countUpValues[key] = target;
					clearInterval(timer);
				} else {
					countUpValues[key] = Math.floor(current);
				}
			}, stepDuration);
		});
	}

	function initializeCharts() {
		chartInstances.forEach(chart => {
			try { chart.destroy(); } catch (e) {}
		});
		chartInstances = [];

		const c = getColors();

		Chart.defaults.font.family = "'Lato', sans-serif";
		Chart.defaults.color = c.chartText;

		// Growth Trend
		const trendCtx = document.getElementById('trendChart');
		if (!trendCtx) return;
		try {
			const trendChart = new Chart(trendCtx, {
				type: 'line',
				data: {
					labels: growthData.map(d => d.label),
					datasets: [{
						label: 'Deals Added',
						data: growthData.map(d => d.deals),
						borderColor: c.chartLine,
						backgroundColor: c.chartFill,
						fill: true,
						tension: 0.4,
						pointRadius: 3,
						pointHoverRadius: 6,
						pointBackgroundColor: c.chartPoint,
						pointBorderColor: c.chartPointBorder,
						pointBorderWidth: 2
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: {
						legend: { display: false },
						tooltip: {
							backgroundColor: c.tooltipBg,
							titleFont: { family: "'Montserrat', sans-serif", weight: '600' },
							borderColor: darkMode ? 'rgba(197, 165, 90, 0.2)' : 'transparent',
							borderWidth: darkMode ? 1 : 0,
							mode: 'index',
							intersect: false
						}
					},
					scales: {
						y: {
							beginAtZero: true,
							grid: { color: c.chartGrid },
							ticks: { color: c.chartText }
						},
						x: {
							grid: { display: false },
							ticks: { maxTicksLimit: 10, color: c.chartText }
						}
					}
				}
			});
			chartInstances.push(trendChart);
		} catch (e) {
			console.error('Error creating trend chart:', e);
		}

		// Weekly Average
		const weeklyCtx = document.getElementById('weeklyChart');
		if (!weeklyCtx) return;
		try {
			const weeklyChart = new Chart(weeklyCtx, {
				type: 'bar',
				data: {
					labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Current Week'],
					datasets: [{
						label: 'Deals',
						data: [3147, 3584, 3961, 4312, 4728],
						backgroundColor: (context) => {
							return context.dataIndex === 4 ? c.barPrimary : c.barMuted;
						},
						borderRadius: 4,
						barThickness: 50
					}]
				},
				options: {
					responsive: true,
					maintainAspectRatio: false,
					plugins: {
						legend: { display: false },
						tooltip: {
							backgroundColor: c.tooltipBg,
							titleFont: { family: "'Montserrat', sans-serif", weight: '600' },
							borderColor: darkMode ? 'rgba(197, 165, 90, 0.2)' : 'transparent',
							borderWidth: darkMode ? 1 : 0,
							callbacks: {
								label: function(context) {
									return `${context.parsed.y.toLocaleString()} deals`;
								}
							}
						}
					},
					scales: {
						y: {
							beginAtZero: true,
							grid: { color: c.chartGrid },
							ticks: { color: c.chartText }
						},
						x: {
							grid: { display: false },
							ticks: { color: c.chartText }
						}
					}
				}
			});
			chartInstances.push(weeklyChart);
		} catch (e) {
			console.error('Error creating weekly chart:', e);
		}
	}

	function refreshData() {
		loading = true;
		chartsInitialized = false;
		chartInstances.forEach(chart => {
			try { chart.destroy(); } catch (e) {}
		});
		chartInstances = [];

		setTimeout(() => {
			animateCountUp();
			loading = false;
		}, 500);
	}

	function formatNumber(num) {
		if (num >= 1000) {
			return (num / 1000).toFixed(1) + 'k';
		}
		return num.toLocaleString();
	}
</script>

<svelte:window on:resize={() => {
	chartInstances.forEach(chart => chart.resize());
}} />

<div class="min-h-screen page-bg p-4 md:p-6 lg:p-8">
	<div class="max-w-7xl mx-auto">
		<!-- Header -->
		<div class="mb-10 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
			<div>
				<p class="text-xs font-heading font-semibold tracking-widest uppercase text-gold-400 mb-2">Thesis Capital Partners</p>
				<h1 class="text-3xl md:text-4xl font-heading font-bold text-heading mb-1">
					Metrics Dashboard
				</h1>
				<p class="font-body text-muted-theme">
					Scraper and CRM conversion analytics
				</p>
			</div>
			<!-- Dark Mode Toggle -->
			<button
				onclick={toggleDarkMode}
				class="toggle-btn p-2.5 rounded-lg border transition-all duration-300"
				aria-label="Toggle dark mode"
			>
				{#if darkMode}
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
					</svg>
				{:else}
					<svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
					</svg>
				{/if}
			</button>
		</div>

		{#if error}
			<div class="mb-6 p-4 rounded-lg border font-body error-box">
				{error}
			</div>
		{/if}

		{#if loading}
			<div class="space-y-6">
				<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
					{#each Array(4) as _}
						<div class="skeleton h-32 rounded-xl"></div>
					{/each}
				</div>
				<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
					{#each Array(3) as _}
						<div class="skeleton h-64 rounded-xl"></div>
					{/each}
				</div>
			</div>
		{:else}
			<!-- Hero Stats -->
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
				<!-- Total Deals -->
				<div class="rounded-xl shadow-sm p-6 hover:shadow-md transition-all gradient-navy text-white relative overflow-hidden group border border-navy-600/20">
					<div class="absolute top-0 right-0 w-32 h-32 bg-white opacity-5 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
					<div class="relative z-10">
						<div class="flex items-center justify-between mb-4">
							<h3 class="text-xs font-heading font-semibold tracking-wider uppercase opacity-80" style="color: white">Total Deals</h3>
							<svg class="w-5 h-5 opacity-60" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
							</svg>
						</div>
						<p class="text-3xl font-heading font-bold mb-1 animate-count-up" style="color: white">
							{formatNumber(countUpValues.totalDeals)}+
						</p>
						<p class="text-sm font-body opacity-60">deals in database</p>
					</div>
				</div>

				<!-- Deals Last Month -->
				<div class="card shadow-sm p-6 hover:shadow-md transition-all relative overflow-hidden group">
					<div class="absolute top-0 left-0 w-1 h-full bg-gold-400"></div>
					<div class="relative z-10">
						<div class="flex items-center justify-between mb-4">
							<h3 class="text-xs font-heading font-semibold tracking-wider uppercase text-muted-theme">Deals Last Month</h3>
							<svg class="w-5 h-5 text-gold-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
							</svg>
						</div>
						<p class="text-3xl font-heading font-bold mb-1 text-heading animate-count-up">
							{formatNumber(countUpValues.last30Days)}
						</p>
						<p class="text-sm font-body text-muted-theme flex items-center gap-1">
							<span class="text-success">+</span> last 30 days
						</p>
					</div>
				</div>

				<!-- Deals This Week -->
				<div class="card shadow-sm p-6 hover:shadow-md transition-all relative overflow-hidden group">
					<div class="absolute top-0 left-0 w-1 h-full bg-success"></div>
					<div class="relative z-10">
						<div class="flex items-center justify-between mb-4">
							<h3 class="text-xs font-heading font-semibold tracking-wider uppercase text-muted-theme">Deals This Week</h3>
							<svg class="w-5 h-5 text-success" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
							</svg>
						</div>
						<p class="text-3xl font-heading font-bold mb-1 text-heading animate-count-up">
							{formatNumber(countUpValues.weeklyAverage)}
						</p>
						<p class="text-sm font-body text-muted-theme">last 7 days</p>
					</div>
				</div>

				<!-- Total Sources -->
				<div class="card shadow-sm p-6 hover:shadow-md transition-all relative overflow-hidden group">
					<div class="absolute top-0 left-0 w-1 h-full bg-warning"></div>
					<div class="relative z-10">
						<div class="flex items-center justify-between mb-4">
							<h3 class="text-xs font-heading font-semibold tracking-wider uppercase text-muted-theme">Total Sources</h3>
							<svg class="w-5 h-5 text-warning" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
							</svg>
						</div>
						<p class="text-3xl font-heading font-bold mb-1 text-heading animate-count-up">
							+{countUpValues.totalSources}
						</p>
						<p class="text-sm font-body text-muted-theme">sources</p>
					</div>
				</div>
			</div>

			<!-- Charts -->
			<div class="space-y-6">
				<div class="card shadow-sm p-6">
					<h2 class="text-lg font-heading font-semibold text-heading mb-4">
						Growth Trend <span class="text-sm font-normal text-muted-theme">(Last 30 Days)</span>
					</h2>
					<div class="h-64">
						<canvas id="trendChart"></canvas>
					</div>
				</div>

				<div class="card shadow-sm p-6">
					<h2 class="text-lg font-heading font-semibold text-heading mb-4">
						Weekly Average Comparison
					</h2>
					<div class="h-64">
						<canvas id="weeklyChart"></canvas>
					</div>
					<div class="mt-4 flex items-center gap-6 text-sm font-body">
						<div class="flex items-center gap-2">
							<div class="w-3 h-3 rounded-sm legend-primary"></div>
							<span class="text-muted-theme">Current Week</span>
						</div>
						<div class="flex items-center gap-2">
							<div class="w-3 h-3 rounded-sm legend-muted"></div>
							<span class="text-muted-theme">Previous Weeks</span>
						</div>
					</div>
				</div>
			</div>
		{/if}
	</div>
</div>

<style>
	.toggle-btn {
		background-color: var(--bg-card);
		border-color: var(--border-card);
		color: var(--text-body);
	}
	.toggle-btn:hover {
		opacity: 0.85;
	}
	:global(html.dark) .toggle-btn {
		color: #C5A55A;
	}

	.refresh-btn {
		background-color: #1B2A4A;
		color: #ffffff;
	}
	.refresh-btn:hover {
		background-color: #2D4A7A;
	}
	:global(html.dark) .refresh-btn {
		background-color: #C5A55A;
		color: #0F1829;
	}
	:global(html.dark) .refresh-btn:hover {
		background-color: #D4BE74;
	}

	.error-box {
		background-color: #fef2f2;
		border-color: #fecaca;
		color: #991b1b;
	}
	:global(html.dark) .error-box {
		background-color: rgba(184, 84, 80, 0.1);
		border-color: rgba(184, 84, 80, 0.3);
		color: #fca5a5;
	}

	.legend-primary {
		background-color: #1B2A4A;
	}
	:global(html.dark) .legend-primary {
		background-color: #C5A55A;
	}

	.legend-muted {
		background-color: #1B2A4A;
		opacity: 0.35;
	}
	:global(html.dark) .legend-muted {
		background-color: #C5A55A;
		opacity: 0.35;
	}
</style>
