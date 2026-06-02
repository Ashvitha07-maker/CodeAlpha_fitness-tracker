// Workout data array
let workouts = [];
let currentFilter = "all"; // all, week, month
let dailyGoal = 30; // default 30 minutes

// DOM Elements
const totalWorkoutsEl = document.getElementById("totalWorkouts");
const totalMinutesEl = document.getElementById("totalMinutes");
const totalCaloriesEl = document.getElementById("totalCalories");
const weeklyWorkoutsEl = document.getElementById("weeklyWorkouts");
const workoutListEl = document.getElementById("workoutList");
const addWorkoutBtn = document.getElementById("addWorkoutBtn");
const exerciseType = document.getElementById("exerciseType");
const duration = document.getElementById("duration");
const calories = document.getElementById("calories");
const workoutDate = document.getElementById("workoutDate");
const dailyGoalInput = document.getElementById("dailyGoal");
const setGoalBtn = document.getElementById("setGoalBtn");
const progressBar = document.getElementById("progressBar");
const goalMessage = document.getElementById("goalMessage");

// Load data from localStorage when page loads
function loadData() {
    const savedWorkouts = localStorage.getItem("fitnessWorkouts");
    if (savedWorkouts) {
        workouts = JSON.parse(savedWorkouts);
    }
    
    const savedGoal = localStorage.getItem("dailyGoal");
    if (savedGoal) {
        dailyGoal = parseInt(savedGoal);
        dailyGoalInput.value = dailyGoal;
    }
    
    updateDashboard();
    renderWorkoutList();
    updateProgressBar();
}

// Save workouts to localStorage
function saveWorkouts() {
    localStorage.setItem("fitnessWorkouts", JSON.stringify(workouts));
}

// Save daily goal to localStorage
function saveGoal() {
    localStorage.setItem("dailyGoal", dailyGoal);
}

// Add new workout
function addWorkout() {
    // Get values from form
    const type = exerciseType.value;
    const durationValue = parseInt(duration.value);
    const caloriesValue = parseInt(calories.value);
    let date = workoutDate.value;
    
    // Validation
    if (!durationValue || durationValue <= 0) {
        alert("Please enter a valid duration (positive number)");
        return;
    }
    
    if (!caloriesValue || caloriesValue <= 0) {
        alert("Please enter valid calories (positive number)");
        return;
    }
    
    // If no date selected, use today's date
    if (!date) {
        const today = new Date();
        date = today.toISOString().split('T')[0];
    }
    
    // Create workout object
    const workout = {
        id: Date.now(), // unique ID
        type: type,
        duration: durationValue,
        calories: caloriesValue,
        date: date,
        timestamp: new Date(date).getTime()
    };
    
    // Add to workouts array
    workouts.push(workout);
    
    // Sort by date (newest first)
    workouts.sort((a, b) => b.timestamp - a.timestamp);
    
    // Save to localStorage
    saveWorkouts();
    
    // Clear form
    duration.value = "";
    calories.value = "";
    workoutDate.value = "";
    
    // Update UI
    updateDashboard();
    renderWorkoutList();
    updateProgressBar();
    
    alert("Workout added successfully! 💪");
}

// Delete workout
function deleteWorkout(id) {
    if (confirm("Are you sure you want to delete this workout?")) {
        workouts = workouts.filter(workout => workout.id !== id);
        saveWorkouts();
        updateDashboard();
        renderWorkoutList();
        updateProgressBar();
    }
}

// Calculate total minutes for today
function getTodayTotalMinutes() {
    const today = new Date().toISOString().split('T')[0];
    let total = 0;
    
    workouts.forEach(workout => {
        if (workout.date === today) {
            total += workout.duration;
        }
    });
    
    return total;
}

// Update progress bar
function updateProgressBar() {
    const todayMinutes = getTodayTotalMinutes();
    const percentage = Math.min((todayMinutes / dailyGoal) * 100, 100);
    
    progressBar.style.width = percentage + "%";
    progressBar.textContent = Math.round(percentage) + "%";
    
    if (todayMinutes >= dailyGoal) {
        goalMessage.textContent = "🎉 Congratulations! You've reached your daily goal! 🎉";
        goalMessage.style.color = "#4CAF50";
    } else {
        const remaining = dailyGoal - todayMinutes;
        goalMessage.textContent = `📊 You need ${remaining} more minutes to reach your daily goal of ${dailyGoal} minutes.`;
        goalMessage.style.color = "#666";
    }
}

// Set daily goal
function setDailyGoal() {
    let newGoal = parseInt(dailyGoalInput.value);
    
    if (!newGoal || newGoal <= 0) {
        alert("Please enter a valid goal (positive number)");
        return;
    }
    
    dailyGoal = newGoal;
    saveGoal();
    updateProgressBar();
    alert(`Daily goal set to ${dailyGoal} minutes! 🎯`);
}

// Update dashboard statistics
function updateDashboard() {
    // Total workouts
    const totalWorkouts = workouts.length;
    totalWorkoutsEl.textContent = totalWorkouts;
    
    // Total minutes and calories
    let totalMinutes = 0;
    let totalCalories = 0;
    
    workouts.forEach(workout => {
        totalMinutes += workout.duration;
        totalCalories += workout.calories;
    });
    
    totalMinutesEl.textContent = totalMinutes;
    totalCaloriesEl.textContent = totalCalories;
    
    // Weekly workouts (last 7 days)
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    let weeklyCount = 0;
    workouts.forEach(workout => {
        if (workout.timestamp >= oneWeekAgo.getTime()) {
            weeklyCount++;
        }
    });
    
    weeklyWorkoutsEl.textContent = weeklyCount;
}

// Filter workouts based on selected filter
function getFilteredWorkouts() {
    const now = new Date();
    
    if (currentFilter === "week") {
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(now.getDate() - 7);
        return workouts.filter(workout => workout.timestamp >= oneWeekAgo.getTime());
    } 
    else if (currentFilter === "month") {
        const oneMonthAgo = new Date();
        oneMonthAgo.setMonth(now.getMonth() - 1);
        return workouts.filter(workout => workout.timestamp >= oneMonthAgo.getTime());
    }
    
    return workouts; // "all" filter
}

// Render workout list
function renderWorkoutList() {
    const filteredWorkouts = getFilteredWorkouts();
    
    if (filteredWorkouts.length === 0) {
        workoutListEl.innerHTML = '<div class="empty-state">📭 No workouts found. Add your first workout above!</div>';
        return;
    }
    
    workoutListEl.innerHTML = "";
    
    filteredWorkouts.forEach(workout => {
        const workoutDiv = document.createElement("div");
        workoutDiv.className = "workout-item";
        
        // Format date nicely
        const dateObj = new Date(workout.date);
        const formattedDate = dateObj.toLocaleDateString('en-US', { 
            weekday: 'short', 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric' 
        });
        
        workoutDiv.innerHTML = `
            <div class="workout-info">
                <div class="workout-type">${getEmojiForExercise(workout.type)} ${workout.type}</div>
                <div class="workout-details">
                    ⏱️ ${workout.duration} minutes | 🔥 ${workout.calories} calories
                </div>
                <div class="workout-date">📅 ${formattedDate}</div>
            </div>
            <button class="delete-workout" data-id="${workout.id}">Delete</button>
        `;
        
        workoutListEl.appendChild(workoutDiv);
    });
    
    // Add delete event listeners to all delete buttons
    document.querySelectorAll(".delete-workout").forEach(button => {
        button.addEventListener("click", (e) => {
            const id = parseInt(button.getAttribute("data-id"));
            deleteWorkout(id);
        });
    });
}

// Get emoji for exercise type
function getEmojiForExercise(type) {
    const emojis = {
        "Running": "🏃",
        "Walking": "🚶",
        "Cycling": "🚴",
        "Swimming": "🏊",
        "Yoga": "🧘",
        "Weight Training": "🏋️"
    };
    return emojis[type] || "💪";
}

// Set up filter buttons
function setupFilters() {
    const filterBtns = document.querySelectorAll(".filter-btn");
    
    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            // Remove active class from all
            filterBtns.forEach(b => b.classList.remove("active"));
            // Add active class to clicked
            btn.classList.add("active");
            // Update filter
            currentFilter = btn.getAttribute("data-filter");
            // Re-render list
            renderWorkoutList();
        });
    });
}

// Set today's date as default in date input
function setDefaultDate() {
    const today = new Date();
    const formattedDate = today.toISOString().split('T')[0];
    workoutDate.value = formattedDate;
}

// Event listeners
addWorkoutBtn.addEventListener("click", addWorkout);
setGoalBtn.addEventListener("click", setDailyGoal);

// Initialize the app
setDefaultDate();
setupFilters();
loadData();