/**
 * static/script.js
 * ================
 * Frontend JavaScript logic for Student Performance Predictor
 * Handles form validation, API communication, and chart rendering
 */

// Global variables
let performanceChart = null;

// DOM Elements
const form = document.getElementById('predictionForm');
const resultCard = document.getElementById('resultCard');
const predictedScoreEl = document.getElementById('predictedScore');
const gradeBadgeEl = document.getElementById('gradeBadge');
const loadingOverlay = document.getElementById('loadingOverlay');
const errorToast = document.getElementById('errorToast');
const errorMessageEl = document.getElementById('errorMessage');

/**
 * Initialize the application
 */
document.addEventListener('DOMContentLoaded', function() {
    console.log('Student Performance Predictor initialized');
    initializeChart();
});

/**
 * Initialize an empty Chart.js bar chart
 */
function initializeChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    performanceChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['Predicted Score'],
            datasets: [{
                label: 'Score',
                data: [0],
                backgroundColor: [
                    'rgba(102, 126, 234, 0.6)'
                ],
                borderColor: [
                    'rgba(102, 126, 234, 1)'
                ],
                borderWidth: 2,
                borderRadius: 8,
                borderSkipped: false,
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(26, 26, 46, 0.9)',
                    titleFont: {
                        family: "'Poppins', sans-serif",
                        size: 14
                    },
                    bodyFont: {
                        family: "'Poppins', sans-serif",
                        size: 13
                    },
                    padding: 12,
                    cornerRadius: 8,
                    callbacks: {
                        label: function(context) {
                            return `Score: ${context.raw}`;
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    },
                    ticks: {
                        font: {
                            family: "'Poppins', sans-serif",
                            size: 12
                        },
                        color: '#6b7280'
                    }
                },
                x: {
                    grid: {
                        display: false
                    },
                    ticks: {
                        font: {
                            family: "'Poppins', sans-serif",
                            size: 12
                        },
                        color: '#6b7280'
                    }
                }
            },
            animation: {
                duration: 1000,
                easing: 'easeOutQuart'
            }
        }
    });
}

/**
 * Validate form inputs on the client side
 * @returns {Object} - { isValid: boolean, errors: string[] }
 */
function validateForm() {
    const errors = [];
    
    // Get form values
    const studyHours = parseFloat(document.getElementById('study_hours').value);
    const attendance = parseFloat(document.getElementById('attendance').value);
    const previousScore = parseFloat(document.getElementById('previous_score').value);
    const sleepHours = parseFloat(document.getElementById('sleep_hours').value);
    const participation = document.getElementById('participation').value;
    
    // Validate study hours
    if (isNaN(studyHours) || studyHours < 0 || studyHours > 24) {
        errors.push('Study hours must be between 0 and 24');
    }
    
    // Validate attendance
    if (isNaN(attendance) || attendance < 0 || attendance > 100) {
        errors.push('Attendance must be between 0 and 100');
    }
    
    // Validate previous score
    if (isNaN(previousScore) || previousScore < 0 || previousScore > 100) {
        errors.push('Previous score must be between 0 and 100');
    }
    
    // Validate sleep hours
    if (isNaN(sleepHours) || sleepHours < 0 || sleepHours > 24) {
        errors.push('Sleep hours must be between 0 and 24');
    }
    
    // Validate participation
    if (!participation || !['Low', 'Medium', 'High'].includes(participation)) {
        errors.push('Please select a participation level');
    }
    
    return {
        isValid: errors.length === 0,
        errors: errors
    };
}

/**
 * Show loading animation
 */
function showLoading() {
    loadingOverlay.classList.add('active');
}

/**
 * Hide loading animation
 */
function hideLoading() {
    loadingOverlay.classList.remove('active');
}

/**
 * Show error toast message
 * @param {string} message - Error message to display
 */
function showError(message) {
    errorMessageEl.textContent = message;
    errorToast.classList.add('active');
    
    // Auto-hide after 5 seconds
    setTimeout(() => {
        hideError();
    }, 5000);
}

/**
 * Hide error toast
 */
function hideError() {
    errorToast.classList.remove('active');
}

/**
 * Update the result display with predicted score and grade
 * @param {number} score - Predicted score
 * @param {string} grade - Predicted grade
 */
function displayResult(score, grade) {
    // Update score
    animateValue(predictedScoreEl, 0, score, 1000);
    
    // Update grade badge
    gradeBadgeEl.textContent = grade;
    gradeBadgeEl.className = 'grade-badge';
    
    // Add appropriate class based on grade
    switch(grade) {
        case 'A':
            gradeBadgeEl.classList.add('grade-a');
            break;
        case 'B':
            gradeBadgeEl.classList.add('grade-b');
            break;
        case 'C':
            gradeBadgeEl.classList.add('grade-c');
            break;
        case 'Fail':
            gradeBadgeEl.classList.add('grade-fail');
            break;
    }
    
    // Update chart
    updateChart(score);
    
    // Show result card
    resultCard.classList.remove('hidden');
}

/**
 * Animate number counting
 * @param {HTMLElement} element - Element to animate
 * @param {number} start - Start value
 * @param {number} end - End value
 * @param {number} duration - Animation duration in ms
 */
function animateValue(element, start, end, duration) {
    const range = end - start;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out quart easing function
        const easeProgress = 1 - Math.pow(1 - progress, 4);
        
        const current = start + (range * easeProgress);
        element.textContent = current.toFixed(1);
        
        if (progress < 1) {
            requestAnimationFrame(update);
        } else {
            element.textContent = end.toFixed(1);
        }
    }
    
    requestAnimationFrame(update);
}

/**
 * Update the Chart.js bar chart with new score
 * @param {number} score - New predicted score
 */
function updateChart(score) {
    if (performanceChart) {
        performanceChart.data.datasets[0].data = [score];
        
        // Change color based on score
        let color;
        if (score >= 90) {
            color = 'rgba(16, 185, 129, 0.6)'; // Green
        } else if (score >= 75) {
            color = 'rgba(59, 130, 246, 0.6)'; // Blue
        } else if (score >= 60) {
            color = 'rgba(245, 158, 11, 0.6)'; // Orange
        } else {
            color = 'rgba(239, 68, 68, 0.6)'; // Red
        }
        
        performanceChart.data.datasets[0].backgroundColor = [color];
        performanceChart.data.datasets[0].borderColor = [color.replace('0.6', '1')];
        
        performanceChart.update();
    }
}

/**
 * Send prediction request to the API
 * @param {Object} formData - Form data object
 */
async function sendPredictionRequest(formData) {
    try {
        const response = await fetch('/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(formData)
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Prediction failed');
        }
        
        return data;
    } catch (error) {
        console.error('Prediction error:', error);
        throw error;
    }
}

/**
 * Handle form submission
 */
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validate form
    const validation = validateForm();
    if (!validation.isValid) {
        showError(validation.errors.join('. '));
        return;
    }
    
    // Get form values
    const formData = {
        study_hours: parseFloat(document.getElementById('study_hours').value),
        attendance: parseFloat(document.getElementById('attendance').value),
        previous_score: parseFloat(document.getElementById('previous_score').value),
        sleep_hours: parseFloat(document.getElementById('sleep_hours').value),
        participation: document.getElementById('participation').value
    };
    
    // Show loading
    showLoading();
    
    try {
        // Send request to API
        const result = await sendPredictionRequest(formData);
        
        // Display result
        displayResult(result.predicted_score, result.grade);
        
    } catch (error) {
        // Show error message
        showError(error.message || 'An error occurred while making the prediction');
    } finally {
        // Hide loading
        hideLoading();
    }
});

/**
 * Handle form reset
 */
form.addEventListener('reset', function() {
    // Reset score display
    predictedScoreEl.textContent = '--';
    
    // Reset grade badge
    gradeBadgeEl.textContent = '--';
    gradeBadgeEl.className = 'grade-badge';
    
    // Reset chart
    if (performanceChart) {
        performanceChart.data.datasets[0].data = [0];
        performanceChart.data.datasets[0].backgroundColor = ['rgba(102, 126, 234, 0.6)'];
        performanceChart.update();
    }
});

// Close error toast when clicking outside
document.addEventListener('click', function(e) {
    if (!errorToast.contains(e.target) && !e.target.closest('button[type="submit"]')) {
        // Only hide if clicking outside the error toast and not on submit button
    }
});

// Add input field validation feedback
document.querySelectorAll('.form-group input, .form-group select').forEach(input => {
    input.addEventListener('blur', function() {
        if (this.checkValidity()) {
            this.style.borderColor = '#10b981';
        } else {
            this.style.borderColor = '#ef4444';
        }
    });
    
    input.addEventListener('input', function() {
        if (this.checkValidity()) {
            this.style.borderColor = '#e5e7eb';
        }
    });
});

console.log('JavaScript loaded successfully');
