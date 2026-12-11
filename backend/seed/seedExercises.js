import dotenv from "dotenv";
import mongoose from "mongoose";
import Exercise from "../models/Exercise.js";
import Challenge from "../models/Challenge.js";

dotenv.config();

const exercises = [
  // CHEST
  {
    name: "Barbell Bench Press",
    muscleGroup: "Chest",
    description:
      "Classic compound upper-body lift targeting the pectoralis major, anterior deltoids, and triceps.",
    instructions: [
      "Lie flat on a bench with eyes directly beneath the barbell and feet planted firmly on the floor.",
      "Grip the bar slightly wider than shoulder-width and unrack it over your chest.",
      "Lower the bar under control to your mid-chest while keeping elbows tucked at roughly 45 degrees.",
      "Press the bar back up explosively until your arms are locked out.",
    ],
    defaultSets: 4,
    defaultReps: "8-10",
    difficulty: "Intermediate",
    equipment: "Barbell & Bench",
    imageUrl:
      "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=barbell+bench+press+proper+form",
  },
  {
    name: "Incline Dumbbell Press",
    muscleGroup: "Chest",
    description:
      "Focuses on the upper clavicular head of the chest while improving shoulder stability.",
    instructions: [
      "Set an adjustable bench to a 30-to-45-degree incline.",
      "Hold a dumbbell in each hand at shoulder level with palms facing forward.",
      "Press the weights upward until they nearly touch above your upper chest.",
      "Lower slowly for 2-3 seconds back to the starting stretch.",
    ],
    defaultSets: 3,
    defaultReps: "10-12",
    difficulty: "Beginner",
    equipment: "Dumbbells & Incline Bench",
    imageUrl:
      "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=incline+dumbbell+press+form",
  },
  {
    name: "Push-Ups",
    muscleGroup: "Chest",
    description:
      "Foundational bodyweight movement building chest, triceps, shoulder, and core endurance.",
    instructions: [
      "Start in a high plank position with hands slightly wider than shoulders.",
      "Brace your core and keep a straight line from head to heels.",
      "Lower your chest toward the floor by bending your elbows at a 45-degree angle.",
      "Push through your palms to return to the top position.",
    ],
    defaultSets: 3,
    defaultReps: "15-20",
    difficulty: "Beginner",
    equipment: "Bodyweight",
    imageUrl:
      "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=proper+push+up+form",
  },

  // BACK
  {
    name: "Pull-Ups",
    muscleGroup: "Back",
    description:
      "High-value vertical pulling exercise for building lat width, upper-back thickness, and grip strength.",
    instructions: [
      "Grip the pull-up bar slightly wider than shoulder-width with palms facing away.",
      "Engage your shoulder blades downward before pulling.",
      "Pull your chest toward the bar until your chin clears it.",
      "Lower smoothly to a full dead hang with control.",
    ],
    defaultSets: 4,
    defaultReps: "6-10",
    difficulty: "Intermediate",
    equipment: "Pull-up Bar",
    imageUrl:
      "https://images.unsplash.com/photo-1598971457999-ca4ef48a9a71?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=pull+ups+proper+form",
  },
  {
    name: "Bent-Over Barbell Row",
    muscleGroup: "Back",
    description:
      "Heavy horizontal pulling movement strengthening the lats, rhomboids, traps, and lower back.",
    instructions: [
      "Stand with feet hip-width apart and hinge forward at the hips until torso is ~45 degrees.",
      "Grip the barbell just outside your knees with a flat back.",
      "Row the barbell toward your lower ribcage, squeezing your shoulder blades together.",
      "Lower the bar slowly without rounding your spine.",
    ],
    defaultSets: 4,
    defaultReps: "8-10",
    difficulty: "Intermediate",
    equipment: "Barbell",
    imageUrl:
      "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=barbell+bent+over+row+form",
  },
  {
    name: "Lat Pulldown",
    muscleGroup: "Back",
    description:
      "Cable pulling exercise ideal for isolating the latissimus dorsi with adjustable resistance.",
    instructions: [
      "Sit securely under the thigh pads and grasp the wide bar attachment.",
      "Lean back slightly and pull the bar down toward your upper chest.",
      "Pause briefly at the bottom while driving elbows down and back.",
      "Control the bar back up until arms are fully extended.",
    ],
    defaultSets: 3,
    defaultReps: "10-12",
    difficulty: "Beginner",
    equipment: "Cable Machine",
    imageUrl:
      "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=lat+pulldown+form",
  },

  // LEGS
  {
    name: "Barbell Back Squat",
    muscleGroup: "Legs",
    description:
      "King of lower-body compound exercises targeting quadriceps, glutes, hamstrings, and core stability.",
    instructions: [
      "Position the barbell across your upper traps and step back with feet shoulder-width apart.",
      "Brace your core and initiate the descent by pushing hips back and bending knees.",
      "Squat until thighs are at least parallel to the floor while keeping chest proud.",
      "Drive through your mid-foot to stand back upright.",
    ],
    defaultSets: 4,
    defaultReps: "6-8",
    difficulty: "Intermediate",
    equipment: "Barbell & Squat Rack",
    imageUrl:
      "https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=barbell+back+squat+form",
  },
  {
    name: "Romanian Deadlift",
    muscleGroup: "Legs",
    description:
      "Hip-hinge exercise targeting the hamstrings, glutes, and posterior chain strength.",
    instructions: [
      "Hold a barbell or dumbbells in front of your thighs with knees slightly bent.",
      "Push your hips straight back while sliding the weight down your legs.",
      "Stop once you feel a deep hamstring stretch with a neutral spine.",
      "Drive your hips forward to return to standing.",
    ],
    defaultSets: 3,
    defaultReps: "8-10",
    difficulty: "Intermediate",
    equipment: "Barbell or Dumbbells",
    imageUrl:
      "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=romanian+deadlift+form",
  },
  {
    name: "Walking Lunges",
    muscleGroup: "Legs",
    description:
      "Unilateral lower-body exercise improving leg strength, balance, and glute activation.",
    instructions: [
      "Stand tall holding dumbbells at your sides or using bodyweight.",
      "Step forward with one leg and lower until both knees form 90-degree angles.",
      "Push off the front heel to bring your back leg forward into the next stride.",
      "Keep torso upright throughout every repetition.",
    ],
    defaultSets: 3,
    defaultReps: "12 each leg",
    difficulty: "Beginner",
    equipment: "Dumbbells or Bodyweight",
    imageUrl:
      "https://images.unsplash.com/photo-1434608519344-49d77a699e1d?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=walking+lunges+form",
  },

  // ARMS
  {
    name: "Dumbbell Bicep Curls",
    muscleGroup: "Biceps",
    description:
      "Focused isolation movement for building bicep peak, thickness, and forearm strength.",
    instructions: [
      "Stand upright holding a dumbbell in each hand with elbows pinned close to your sides.",
      "Curl the weights upward while supinating your palms toward your shoulders.",
      "Squeeze the biceps hard at the top without swinging your torso.",
      "Lower slowly back to full extension.",
    ],
    defaultSets: 3,
    defaultReps: "10-12",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    imageUrl:
      "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=dumbbell+bicep+curl+form",
  },
  {
    name: "Tricep Rope Pushdown",
    muscleGroup: "Triceps",
    description:
      "Cable isolation exercise sculpting all three heads of the triceps with constant tension.",
    instructions: [
      "Attach a rope handle to a high cable pulley and stand facing the stack.",
      "Keep elbows tucked tightly against your ribs.",
      "Press the rope down and spread the ends apart at the bottom.",
      "Control the rope back up to a 90-degree elbow bend.",
    ],
    defaultSets: 3,
    defaultReps: "12-15",
    difficulty: "Beginner",
    equipment: "Cable Machine",
    imageUrl:
      "https://images.unsplash.com/photo-1532029837206-abbe2b7620e3?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=tricep+rope+pushdown+form",
  },
  {
    name: "Hammer Curls",
    muscleGroup: "Biceps",
    description:
      "Neutral-grip curl emphasizing the brachialis and brachioradialis for thicker arms.",
    instructions: [
      "Hold dumbbells at your sides with palms facing each other (neutral grip).",
      "Curl the dumbbells upward while maintaining neutral wrists.",
      "Pause at the top and lower smoothly without momentum.",
    ],
    defaultSets: 3,
    defaultReps: "10-12",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    imageUrl:
      "https://images.unsplash.com/photo-1584466977773-e625c37cdd50?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=hammer+curls+form",
  },

  // SHOULDERS
  {
    name: "Overhead Barbell Press",
    muscleGroup: "Shoulders",
    description:
      "Primary vertical pushing lift for building powerful anterior and lateral deltoids.",
    instructions: [
      "Hold the barbell at collarbone height with hands just outside shoulder-width.",
      "Brace your core and glutes, then press the bar straight overhead.",
      "Lock out gently above your mid-foot with ears in line with arms.",
      "Lower back to your upper chest under control.",
    ],
    defaultSets: 4,
    defaultReps: "6-8",
    difficulty: "Intermediate",
    equipment: "Barbell",
    imageUrl:
      "https://images.unsplash.com/photo-1526506118085-60ce8714f8c5?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=overhead+barbell+press+form",
  },
  {
    name: "Dumbbell Lateral Raises",
    muscleGroup: "Shoulders",
    description:
      "Essential isolation lift for lateral deltoid width and capped shoulder aesthetics.",
    instructions: [
      "Hold light-to-moderate dumbbells at your sides with a slight elbow bend.",
      "Raise your arms out to the sides until parallel with the floor.",
      "Lead with your elbows and avoid shrugging your traps.",
      "Lower slowly to resist gravity.",
    ],
    defaultSets: 3,
    defaultReps: "12-15",
    difficulty: "Beginner",
    equipment: "Dumbbells",
    imageUrl:
      "https://images.unsplash.com/photo-1549060279-7e168fcee0c2?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=dumbbell+lateral+raise+form",
  },
  {
    name: "Face Pulls",
    muscleGroup: "Shoulders",
    description:
      "Posterior deltoid and rotator cuff exercise supporting shoulder health and upright posture.",
    instructions: [
      "Set a rope attachment at upper-chest height on a cable machine.",
      "Pull the rope toward your forehead while separating the handles.",
      "Externally rotate your hands back and squeeze your rear delts.",
      "Return smoothly to the starting stretch.",
    ],
    defaultSets: 3,
    defaultReps: "15",
    difficulty: "Beginner",
    equipment: "Cable Machine",
    imageUrl:
      "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=cable+face+pulls+form",
  },

  // ABS
  {
    name: "Plank Hold",
    muscleGroup: "Abs",
    description:
      "Isometric core stability exercise strengthening the deep transverse abdominis and obliques.",
    instructions: [
      "Place forearms on the floor directly beneath your shoulders.",
      "Extend legs back and squeeze glutes and abs to keep hips level.",
      "Hold the neutral spine position without letting your lower back sag.",
    ],
    defaultSets: 3,
    defaultReps: "45-60 sec",
    difficulty: "Beginner",
    equipment: "Bodyweight",
    imageUrl:
      "https://images.unsplash.com/photo-1566241142559-40e1dab266c6?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=proper+plank+form",
  },
  {
    name: "Hanging Leg Raises",
    muscleGroup: "Abs",
    description:
      "Challenging lower-ab and hip-flexor movement performed from a pull-up bar.",
    instructions: [
      "Hang from a pull-up bar with straight arms and engaged shoulders.",
      "Raise your legs smoothly until thighs reach parallel or toes approach the bar.",
      "Curl your pelvis slightly upward at the top for maximum ab engagement.",
      "Lower without swinging.",
    ],
    defaultSets: 3,
    defaultReps: "10-12",
    difficulty: "Intermediate",
    equipment: "Pull-up Bar",
    imageUrl:
      "https://images.unsplash.com/photo-1571019613576-2b22c76fd955?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=hanging+leg+raises+form",
  },
  {
    name: "Russian Twists",
    muscleGroup: "Abs",
    description:
      "Rotational core movement targeting the obliques and improving torso control.",
    instructions: [
      "Sit on a mat with knees bent and lean torso back about 45 degrees.",
      "Hold a dumbbell, plate, or clasp hands together in front of your chest.",
      "Rotate your ribcage side-to-side, tapping near the floor on each side.",
    ],
    defaultSets: 3,
    defaultReps: "20 total",
    difficulty: "Beginner",
    equipment: "Bodyweight or Dumbbell",
    imageUrl:
      "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=80",
    demoUrl: "https://www.youtube.com/results?search_query=russian+twists+form",
  },
];

const challenges = [
  {
    title: "50 Push-Ups Power Start",
    description:
      "Complete 50 total push-ups today (split into sets as needed) to fire up your upper body.",
    type: "Daily",
    points: 50,
    badgeName: "Chest Igniter",
    targetSummary: "50 Push-Ups in 1 day",
  },
  {
    title: "Core Lockdown 3-Minute Plank",
    description:
      "Accumulate 3 minutes of strict forearm plank holds in a single day.",
    type: "Daily",
    points: 60,
    badgeName: "Iron Core",
    targetSummary: "180 seconds total plank",
  },
  {
    title: "10,000 Steps Active Recovery",
    description:
      "Hit 10,000 brisk steps today to boost cardiovascular endurance and recovery.",
    type: "Daily",
    points: 40,
    badgeName: "Daily Mover",
    targetSummary: "10,000 steps today",
  },
  {
    title: "4-Day Consistency Streak",
    description:
      "Complete at least 4 planned workout sessions within the current week.",
    type: "Weekly",
    points: 150,
    badgeName: "Consistency King",
    targetSummary: "4 workouts this week",
  },
  {
    title: "Full-Body Strength Week",
    description:
      "Log workouts targeting Chest, Back, Legs, Shoulders, Arms, and Abs across the week.",
    type: "Weekly",
    points: 200,
    badgeName: "Total Athlete",
    targetSummary: "All 6 muscle groups trained",
  },
  {
    title: "Progress Check-In Champion",
    description:
      "Record at least 3 progress entries (weight, measurements, or workout notes) this week.",
    type: "Weekly",
    points: 120,
    badgeName: "Data Driven",
    targetSummary: "3 progress logs this week",
  },
];

const seedDatabase = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.includes("<username>") || mongoUri.includes("<cluster-url>")) {
    console.error("Error: Please set a valid MONGO_URI in backend/.env before running the seed script.");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB Atlas for seeding...");

    for (const exercise of exercises) {
      await Exercise.updateOne({ name: exercise.name }, { $set: exercise }, { upsert: true });
    }
    console.log(`Seeded ${exercises.length} exercises across 7 muscle groups.`);

    for (const challenge of challenges) {
      await Challenge.updateOne({ title: challenge.title }, { $set: challenge }, { upsert: true });
    }
    console.log(`Seeded ${challenges.length} daily & weekly fitness challenges.`);

    await mongoose.disconnect();
    console.log("Seeding complete. Database connection closed.");
    process.exit(0);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exit(1);
  }
};

seedDatabase();
