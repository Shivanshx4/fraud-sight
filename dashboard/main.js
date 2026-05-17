document.addEventListener('DOMContentLoaded', async () => {
    // 1. Fetch Data
    let data;
    try {
        const response = await fetch('dashboard_data.json');
        data = await response.json();
    } catch (error) {
        console.error("Failed to load dashboard data:", error);
        return;
    }

    // --- TAB NAVIGATION LOGIC ---
    const navLinks = document.querySelectorAll('.nav-link');
    const tabContents = document.querySelectorAll('.tab-content');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');

    const titles = {
        'overview': { title: 'Dashboard Overview', sub: 'Real-time health insurance claim evaluation and fraud detection.' },
        'live-claims': { title: 'Live Claims Explorer', sub: 'Detailed view of all processed and streaming claims.' },
        'model-performance': { title: 'Model Performance', sub: 'In-depth metrics and comparison of fraud detection models.' },
        'settings': { title: 'System Settings', sub: 'Configure threshold triggers and active model pipelines.' }
    };

    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remove active class from all
            navLinks.forEach(l => l.classList.remove('active'));
            tabContents.forEach(t => {
                t.classList.remove('active');
                t.classList.add('hidden');
            });

            // Add active to clicked
            const targetId = link.getAttribute('data-target');
            link.classList.add('active');
            
            const targetTab = document.getElementById(targetId);
            if(targetTab) {
                targetTab.classList.remove('hidden');
                targetTab.classList.add('active');
            }

            // Update Headers
            if(titles[targetId]) {
                pageTitle.innerText = titles[targetId].title;
                pageSubtitle.innerText = titles[targetId].sub;
            }
        });
    });

    // --- DATA POPULATION ---
    // 2. Populate KPI Summary
    document.getElementById('kpi-total').innerText = data.summary.total_evaluated.toLocaleString();
    document.getElementById('kpi-flagged').innerText = data.summary.flagged_fraud.toLocaleString();
    document.getElementById('kpi-savings').innerText = "$" + (data.summary.potential_savings / 1000000).toFixed(1) + "M";

    // 3. Initialize Model Performance Charts (Chart.js)
    const labels = data.models_performance.map(m => m.model);
    const rocAucData = data.models_performance.map(m => m.roc_auc * 100);
    const f1Data = data.models_performance.map(m => m.f1 * 100);

    const chartConfig = {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'ROC-AUC (%)',
                    data: rocAucData,
                    backgroundColor: 'rgba(59, 130, 246, 0.8)',
                    borderColor: 'rgba(59, 130, 246, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                },
                {
                    label: 'F1-Score (%)',
                    data: f1Data,
                    backgroundColor: 'rgba(16, 185, 129, 0.8)',
                    borderColor: 'rgba(16, 185, 129, 1)',
                    borderWidth: 1,
                    borderRadius: 4
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: '#94A3B8' } } },
            scales: {
                y: { beginAtZero: false, min: 70, grid: { color: 'rgba(255, 255, 255, 0.05)' }, ticks: { color: '#94A3B8' } },
                x: { grid: { display: false }, ticks: { color: '#94A3B8' } }
            }
        }
    };

    // Render chart on Model Performance tab
    new Chart(document.getElementById('performanceChartFull').getContext('2d'), chartConfig);

    // 4. Simulate Live Feed
    const feedList = document.getElementById('feed-list');
    const feedListFull = document.getElementById('feed-list-full');
    let currentClaimIndex = 0;
    const claims = data.live_claims;

    function formatAmount(amt) {
        return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amt);
    }

    function createClaimElement(claim) {
        const div = document.createElement('div');
        div.className = `claim-item ${claim.is_flagged ? 'flagged' : ''}`;
        
        const triggersHtml = claim.triggers_hit.map(t => `<span class="trigger-badge">${t}</span>`).join('');
        const probClass = claim.fraud_probability > 0.5 ? 'high' : 'low';
        
        div.innerHTML = `
            <div class="claim-header">
                <span class="claim-id">${claim.claim_id}</span>
                <span class="claim-prob ${probClass}">${(claim.fraud_probability * 100).toFixed(1)}% Fraud Prob</span>
            </div>
            <div class="claim-details">
                <span>${claim.procedure}</span>
                <span>${formatAmount(claim.amount)}</span>
            </div>
            <div class="claim-details" style="font-size: 11px; margin-bottom: 0;">
                <span>${claim.hospital}</span>
                <span>Age: ${claim.patient_age} | Date: ${claim.timestamp}</span>
            </div>
            ${claim.is_flagged ? `<div class="claim-triggers" style="margin-top: 8px;">${triggersHtml}</div>` : ''}
        `;
        return div;
    }

    // Add initial claims
    for(let i=0; i<12; i++) {
        if(claims[currentClaimIndex]) {
            const claim = claims[currentClaimIndex];
            feedList.appendChild(createClaimElement(claim));
            feedListFull.appendChild(createClaimElement(claim));
            currentClaimIndex++;
        }
    }

    // Simulate real-time incoming claims
    setInterval(() => {
        if(currentClaimIndex < claims.length) {
            const claim = claims[currentClaimIndex];
            
            // Add to overview feed
            const el1 = createClaimElement(claim);
            feedList.insertBefore(el1, feedList.firstChild);
            if(feedList.children.length > 20) feedList.removeChild(feedList.lastChild);

            // Add to full feed
            const el2 = createClaimElement(claim);
            feedListFull.insertBefore(el2, feedListFull.firstChild);
            if(feedListFull.children.length > 40) feedListFull.removeChild(feedListFull.lastChild);

            currentClaimIndex++;
        } else {
            currentClaimIndex = 0; 
        }
    }, 3500);
});
