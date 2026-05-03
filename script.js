/**
 * AeroPlan AI - Multi-Agent System
 * Logic for Input, Planning, Recommendation, Budget, and Decision Agents
 */

const TRAVEL_KNOWLEDGE_BASE = {
    "paris": {
        "budget": {
            "day1": ["Free walking tour of Le Marais", "Picnic at Champ de Mars", "Visit Notre Dame (Exterior)"],
            "day2": ["Boulangerie breakfast", "Latin Quarter exploration", "Seine riverside walk"],
            "day3": ["Père Lachaise Cemetery", "Canal Saint-Martin stroll", "Street art in Belleville"],
            "places": ["Montmartre", "Sacre-Coeur", "Tuileries Garden"],
            "food": ["L'As du Fallafel", "Du Pain et des Idées", "Creperies in Montparnasse"],
            "activities": ["Street photography", "Vintage book hunting", "Sunset at Trocadéro"]
        },
        "luxury": {
            "day1": ["Private Louvre tour", "Dinner at Le Jules Verne", "Seine Private Cruise"],
            "day2": ["Shopping at Avenue Montaigne", "Opera Garnier gala", "Michelin star lunch"],
            "day3": ["Spa day at The Ritz", "Helicopter tour of Versailles", "Gourmet pastry workshop"],
            "places": ["Place Vendôme", "Palais-Royal", "Foundation Louis Vuitton"],
            "food": ["Guy Savoy", "Septime", "Alain Ducasse"],
            "activities": ["Personal shopping", "Wine tasting", "Private museum access"]
        },
        "adventure": {
            "day1": ["Catacombs exploration", "Bike tour of the city", "Night cycling tour"],
            "day2": ["Climbing stairs of Eiffel Tower", "Parkour session in Bercy", "Kayak on the Marne"],
            "day3": ["Hiking in Fontainebleau", "Hot air balloon flight", "Scooter exploration"],
            "places": ["Catacombs", "Promenade Plantée", "Bois de Boulogne"],
            "food": ["Ground Control", "Marché des Enfants Rouges", "Street food tours"],
            "activities": ["Urban exploration", "Cycling", "Hidden passage discovery"]
        }
    },
    "tokyo": {
        "budget": {
            "day1": ["Shibuya Crossing", "Meiji Shrine", "Harajuku window shopping"],
            "day2": ["Tsukiji Outer Market", "Akihabara exploration", "Ueno Park"],
            "day3": ["Asakusa Senso-ji", "Sumida river walk", "Tokyo Metropolitan Building view"],
            "places": ["Shinjuku Gyoen", "Takeshita Street", "Imperial Palace"],
            "food": ["Ichiran Ramen", "Convenience store feast", "Standing sushi bars"],
            "activities": ["People watching", "Gachapon hunting", "Temple hopping"]
        },
        "luxury": {
            "day1": ["Ginza private shopping", "Omakase at Sukiyabashi Jiro", "Robot Restaurant VIP"],
            "day2": ["Private Tea Ceremony", "Shinkansen First Class trip", "Roppongi Hills view"],
            "day3": ["Ryokan spa experience", "Guided Samurai history tour", "Skyline helicopter tour"],
            "places": ["Ginza Six", "Imperial Hotel", "Omotesando Hills"],
            "food": ["Narisawa", "Kanda", "Ishikawa"],
            "activities": ["Kimono fitting", "Sake tasting", "Art gallery tours"]
        },
        "adventure": {
            "day1": ["Mario Kart street driving", "Robot café experience", "Shinjuku nightlife"],
            "day2": ["Hiking Mt. Takao", "Ninja training workshop", "Vending machine challenge"],
            "day3": ["Virtual Reality park", "Cyberpunk arcade crawl", "Themed café marathon"],
            "places": ["Golden Gai", "TeamLab Borderless", "Joypolis"],
            "food": ["Monster Café", "Zauo Fishing Restaurant", "Memory Lane"],
            "activities": ["Karting", "VR gaming", "Theme café visits"]
        }
    },
    "generic": {
        "budget": {
            "day1": ["Local landmark visit", "City center walking tour", "Public park picnic"],
            "day2": ["Local market exploration", "Free museum entry", "Sunset viewing spot"],
            "day3": ["Hidden alley walk", "Street art discovery", "Local community event"],
            "places": ["Main Square", "Public Garden", "Historic District"],
            "food": ["Street food stalls", "Local bakery", "Budget-friendly bistros"],
            "activities": ["Walking", "Photography", "People watching"]
        },
        "luxury": {
            "day1": ["Private city tour", "Fine dining dinner", "Exclusive lounge visit"],
            "day2": ["Luxury boutique shopping", "Spa & Wellness session", "Theater or Opera"],
            "day3": ["Private boat/car tour", "Specialized workshop", "Gourmet food tour"],
            "places": ["Luxury District", "Top-rated Spa", "Iconic Landmark"],
            "food": ["Michelin-starred restau", "High-end rooftop bar", "Fine wine cellar"],
            "activities": ["Exclusive access", "Concierge services", "Premium tastings"]
        },
        "adventure": {
            "day1": ["Guided outdoor activity", "Local sport event", "Night exploration"],
            "day2": ["Hiking or Biking trip", "Technical workshop", "Unique local challenge"],
            "day3": ["Off-the-beaten-path tour", "Extreme sport session", "Final adventure feast"],
            "places": ["Nature Reserve", "Adventure Park", "Rugged Terrain"],
            "food": ["Themed restaurants", "Expedition-style dining", "Local energetic spots"],
            "activities": ["Climbing", "Exploration", "Interactive games"]
        }
    }
};

class TripPlannerApp {
    constructor() {
        this.form = document.getElementById('plannerForm');
        this.generateBtn = document.getElementById('generateBtn');
        this.resultsArea = document.getElementById('resultsArea');
        this.emptyState = document.getElementById('emptyState');
        this.agentStatusSection = document.getElementById('agentStatusSection');
        this.console = document.getElementById('agentConsole');
        this.toast = document.getElementById('toast');
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleGenerate(e));
    }

    log(msg, type = 'system') {
        const line = document.createElement('div');
        line.className = `console-line ${type}`;
        line.innerText = msg;
        this.console.appendChild(line);
        this.console.scrollTop = this.console.scrollHeight;
    }

    async handleGenerate(e) {
        e.preventDefault();
        
        const data = {
            destination: document.getElementById('destination').value.trim(),
            duration: parseInt(document.getElementById('duration').value),
            budget: parseFloat(document.getElementById('budget').value),
            type: document.getElementById('travelType').value
        };

        // UI Reset
        this.generateBtn.classList.add('loading');
        this.resultsArea.classList.add('hidden');
        this.emptyState.classList.add('hidden');
        this.console.innerHTML = '';
        this.log("Initializing Agent System...", "system");
        this.resetAgentPills();

        try {
            // Agent Orchestration
            const inputData = await this.inputAgent(data);
            const planningData = await this.planningAgent(inputData);
            const recommendationData = await this.recommendationAgent(inputData, planningData);
            const budgetData = await this.budgetAgent(inputData, planningData);
            const decisionData = await this.decisionAgent(inputData, budgetData);

            this.log("All agents completed tasks. Rendering final plan.", "system");
            
            // Final Result Rendering
            this.renderResults(inputData, planningData, recommendationData, budgetData, decisionData);
        } catch (error) {
            console.error("Agent System Error:", error);
            this.log(`Critical Error: ${error.message}`, "system");
            this.showToast("An error occurred during agent processing.");
        } finally {
            this.generateBtn.classList.remove('loading');
        }
    }

    async inputAgent(data) {
        this.activateAgent('agent-input');
        this.log("Input Agent: Receiving user preferences...", "agent");
        await this.delay(600);
        
        this.log(`Input Agent: Destination set to ${data.destination}`, "agent");
        this.log(`Input Agent: Analyzing duration (${data.duration} days) and style (${data.type})`, "thought");
        
        if (!data.destination) throw new Error("Invalid destination");
        
        await this.delay(400);
        this.completeAgent('agent-input');
        return {
            ...data,
            normalizedDestination: data.destination.toLowerCase()
        };
    }

    async planningAgent(data) {
        this.activateAgent('agent-planning');
        this.log("Planning Agent: Commencing itinerary generation...", "agent");
        await this.delay(800);

        this.log(`Planning Agent: Querying local knowledge base for ${data.destination}...`, "thought");
        const kb = TRAVEL_KNOWLEDGE_BASE[data.normalizedDestination] || TRAVEL_KNOWLEDGE_BASE["generic"];
        
        await this.delay(500);
        this.log(`Planning Agent: Constructing ${data.duration}-day strategy using ${data.type} template.`, "agent");
        
        const itinerary = kb[data.type] || kb["budget"];

        await this.delay(500);
        this.completeAgent('agent-planning');
        return {
            days: [itinerary.day1, itinerary.day2, itinerary.day3]
        };
    }

    async recommendationAgent(input, planning) {
        this.activateAgent('agent-recommendation');
        this.log("Recommendation Agent: Identifying top-tier spots...", "agent");
        await this.delay(800);

        this.log("Recommendation Agent: cross-referencing activities with travel style...", "thought");
        const kb = TRAVEL_KNOWLEDGE_BASE[input.normalizedDestination] || TRAVEL_KNOWLEDGE_BASE["generic"];
        const recs = kb[input.type] || kb["budget"];

        await this.delay(400);
        this.log(`Recommendation Agent: Selected ${recs.places.length} places and ${recs.food.length} dining spots.`, "agent");

        this.completeAgent('agent-recommendation');
        return {
            places: recs.places,
            food: recs.food,
            activities: recs.activities
        };
    }

    async budgetAgent(input, planning) {
        this.activateAgent('agent-budget');
        this.log("Budget Agent: Running financial simulation...", "agent");
        await this.delay(800);

        this.log(`Budget Agent: Calculating market rates for ${input.destination}...`, "thought");
        const costPerDay = {
            'budget': 60,
            'adventure': 120,
            'luxury': 350
        };

        const estimatedTotal = costPerDay[input.type] * input.duration;
        const ratio = input.budget / estimatedTotal;

        this.log(`Budget Agent: Comparison complete. User Budget: $${input.budget} | Estimated: $${estimatedTotal}`, "agent");

        let status = 'sufficient';
        let desc = "Your budget is well-aligned with your travel style.";
        
        if (ratio < 0.6) {
            status = 'over';
            desc = "Your budget is significantly lower than estimated costs.";
            this.log("Budget Agent Warning: Major financial shortfall detected.", "thought");
        } else if (ratio < 0.9) {
            status = 'tight';
            desc = "Your budget is tight. You might need to adjust some activities.";
            this.log("Budget Agent Note: Budget is within 10% margin of error.", "thought");
        }

        await this.delay(500);
        this.completeAgent('agent-budget');
        return { status, desc, estimatedTotal };
    }

    async decisionAgent(input, budget) {
        this.activateAgent('agent-decision');
        this.log("Decision Agent: Final review in progress...", "agent");
        await this.delay(800);

        this.log("Decision Agent: Aggregating all agent outputs...", "thought");
        
        let classification = "Well Planned";
        let cssClass = "well-planned";

        if (budget.status === 'over') {
            classification = "Over Budget";
            cssClass = "over-budget";
        } else if (budget.status === 'tight') {
            classification = "Needs Adjustment";
            cssClass = "needs-adjustment";
        }

        await this.delay(400);
        this.log(`Decision Agent: Final Classification -> ${classification}`, "agent");

        this.completeAgent('agent-decision');
        return { classification, cssClass };
    }

    renderResults(input, planning, recs, budget, decision) {
        // Basic Stats
        document.getElementById('resultTripTitle').innerText = `Trip to ${input.destination}`;
        document.getElementById('resDuration').innerText = input.duration;
        document.getElementById('resBudget').innerText = input.budget;
        document.getElementById('resType').innerText = input.type.charAt(0).toUpperCase() + input.type.slice(1);

        // Classification
        const badge = document.getElementById('tripClassification');
        badge.innerText = decision.classification;
        badge.className = `trip-badge ${decision.cssClass}`;

        // Budget Status
        const budgetCard = document.getElementById('budgetStatusCard');
        budgetCard.className = `budget-status-card card ${budget.status}`;
        document.getElementById('budgetStatusTitle').innerText = budget.status === 'sufficient' ? 'Sufficient Budget' : (budget.status === 'tight' ? 'Tight Budget' : 'Insufficient Budget');
        document.getElementById('budgetStatusDesc').innerText = budget.desc;

        // Itinerary
        this.renderList('day1List', planning.days[0]);
        this.renderList('day2List', planning.days[1]);
        this.renderList('day3List', planning.days[2]);

        // Recommendations
        this.renderList('placesRecs', recs.places);
        this.renderList('foodRecs', recs.food);
        this.renderList('activitiesRecs', recs.activities);

        // Show Area
        this.resultsArea.classList.remove('hidden');
        this.showToast("Trip plan generated successfully!");
        
        // Scroll to results
        this.resultsArea.scrollIntoView({ behavior: 'smooth' });
    }

    renderList(id, items) {
        const list = document.getElementById(id);
        list.innerHTML = '';
        items.forEach(item => {
            const li = document.createElement('li');
            li.innerText = item;
            list.appendChild(li);
        });
    }

    activateAgent(id) {
        const pill = document.getElementById(id);
        pill.classList.add('active');
    }

    completeAgent(id) {
        const pill = document.getElementById(id);
        pill.classList.remove('active');
        pill.classList.add('completed');
    }

    resetAgentPills() {
        const pills = document.querySelectorAll('.agent-pill');
        pills.forEach(p => p.classList.remove('active', 'completed'));
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showToast(msg) {
        const toastMsg = document.getElementById('toastMsg');
        toastMsg.innerText = msg;
        this.toast.classList.remove('hidden');
        setTimeout(() => this.toast.classList.add('hidden'), 3000);
    }
}

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    new TripPlannerApp();
});
