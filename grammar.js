// grammar.js નો સંપૂર્ણ નવો કોડ

document.addEventListener("DOMContentLoaded", function() {

    // 1. Daily Streak (સ્ટ્રીક) અને Badge (બેજ) નું લોજિક
    function updateStreak() {
        let streak = 1; // ડિફોલ્ટ સ્ટ્રીક 1 રાખો
        
        try {
            const today = new Date().toDateString(); 
            let lastPlayed = localStorage.getItem("lastPlayedDate");
            let savedStreak = parseInt(localStorage.getItem("dailyStreak"));

            if (lastPlayed !== today) {
                if (lastPlayed) {
                    const lastDate = new Date(lastPlayed);
                    const currentDate = new Date(today);
                    const diffTime = Math.abs(currentDate - lastDate);
                    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 

                    if (diffDays === 1) {
                        streak = (savedStreak || 0) + 1; 
                    } else {
                        streak = 1; 
                    }
                } else {
                    streak = 1; 
                }
                
                localStorage.setItem("dailyStreak", streak);
                localStorage.setItem("lastPlayedDate", today);
            } else {
                streak = savedStreak || 1;
            }
        } catch (error) {
            console.log("લોકલ સ્ટોરેજ બ્લોક છે, ડિફોલ્ટ સ્ટ્રીક વપરાશે.");
        }
        
        // સ્ક્રીન પર સ્ટ્રીક બતાવો
        const streakDisplay = document.getElementById("streak-display");
        if(streakDisplay) {
            streakDisplay.innerText = `🔥 ${streak} Day Streak`;
        }

        // સ્ક્રીન પર બેજ બતાવો
        const badgeDisplay = document.getElementById("badge-display");
        if(badgeDisplay) {
            badgeDisplay.style.display = "inline-block"; 
            
            if (streak >= 30) {
                badgeDisplay.innerText = "🏆 30-Day Legend";
                badgeDisplay.style.background = "#f44336"; 
            } else if (streak >= 7) {
                badgeDisplay.innerText = "🥇 7-Day Champion";
                badgeDisplay.style.background = "#ff9800"; 
            } else if (streak >= 3) {
                badgeDisplay.innerText = "🥈 3-Day Streak";
                badgeDisplay.style.background = "#4caf50"; 
            } else {
                badgeDisplay.innerText = "🎯 Keep Going!";
                badgeDisplay.style.background = "#1a73e8"; 
            }
        }
    }

    // પેજ લોડ થાય ત્યારે સ્ટ્રીક અપડેટ કરો
    updateStreak();

});