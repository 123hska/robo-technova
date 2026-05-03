// One-shot script: adds the "FRC Robot Programming with Java" unit + lessons
// (sourced from the user's curriculum doc) into data/lessons.json.
// Re-running it is idempotent: existing lessons with the same id are replaced.

import { readFileSync, writeFileSync, renameSync } from "node:fs";
import path from "node:path";

const FILE = path.resolve("data/lessons.json");
const SECTION_ID = "software";
const UNIT_ID = "frc-java";

const unit = {
  id: UNIT_ID,
  title: "FRC Robot Programming with Java",
  description:
    "A six-part curriculum that walks through everything an FRC programming team member needs: Java OOP, the WPILib + VS Code toolchain, Git/GitHub collaboration, command-based programming, and advanced motor/sensor control.",
  difficulty: "Intermediate",
  lessonCount: 6,
  lessons: [
    {
      id: "frc-week0-independent-study",
      title: "Independent Study: Java for FRC",
      description:
        "Self-paced intro to object-oriented Java with the FRC concepts you'll actually use on a robot.",
      readTime: "20 min read",
      difficulty: "Beginner",
      order: 1,
      content: `# Independent Study: Java for FRC

A period at the beginning of the season in which team members will have the opportunity to ask questions, familiarize themselves with Java, and fit themselves into the overall structure of the programming department, preparing for the more advanced robot code during the season.

> **Java**: a high-level, class-based, object-oriented programming language that is designed to have as few implementation dependencies as possible.

Our robot code is written in Java, specifically Object-Oriented Java.

## Get started

Complete an introductory Java course like the **Codecademy Java Course**. The relevant sections include:

- Variables
- Object-Oriented Java
- Conditionals and Control Flow
- Arrays and ArrayLists
- Loops
- Access, Encapsulation, and Static Methods
- Inheritance and Polymorphism

If you need help, feel free to reach out. The additional resources below can also help you get a better understanding.

## Concepts you should be familiar with

### Basic syntax

FRC does not require advanced syntax. The basics are enough.

\`\`\`java
// this is a comment
/* this is also a comment */

int wheelCount   = 4;       // whole numbers
double power     = 0.0;     // decimal numbers
boolean enabled  = true;    // true/false
\`\`\`

### Operators

\`+\`, \`-\`, \`*\`, \`/\`, \`%\`, \`==\`, \`!=\`

### If/else, while, for

In robotics, plain \`System.out.println\` statements are not really used. If you want to output something, use:

\`\`\`java
SmartDashboard.putNumber(key, value);
\`\`\`

where \`key\` is a one-word description of what is being outputted.

### Functions / methods + OOP

OOP is the most important Java functionality to learn for FRC.

If you are already familiar with Java or have completed the Codecademy course, check out the resources below for an introduction to FRC programming:

- **WPILib Docs** (for robot programming)
- **WPILib API Docs**
- **ChiefDelphi** (forums for robot programming)
- **FRC Discord** — handy for specific questions, but don't get distracted!

## Quick OOP guide

### Class
A template for an object. In robotics, classes represent commands or subsystems.

### Object
An instance of a class. Use it to access the attributes of its class.

### \`new\` keyword
Used to instantiate an object. Also used in \`addCommands(...)\` for autonomous.

### Constructor
Used to instantiate an object and is declared in a class. In robotics, constructors are used to dependency-inject private instance variables.

### Instance variable
Variables that act as attributes of an object. Declared as \`private\` at the top of the class and modified through methods.

### \`this\` keyword
Refers to private instance variables. Used to differentiate between an instance variable and a parameter passed into the method or constructor.

### Encapsulation
Certain attributes of a class — private instance variables or sometimes methods — are encapsulated, meaning they're local to the class and cannot be accessed by other classes or objects. The result: code that's compact, abstract, and reusable without repetition.

### Polymorphism
The ability of a subclass to inherit and override the methods of a parent class. If an abstract method is declared in the parent, the child class can override that method to carry out a function specific to the child.

> Example: if a parent class has an abstract \`doSomething()\`, each child class can implement \`doSomething()\` differently.

### Overloading vs. overriding

- **Overloading**: same method name, different parameters.
- **Overriding**: a method in the parent class is reused (same name and parameters) and modified in the child class.

> Example: \`toString()\` from the \`Object\` class is overridden in your custom class to return something specific.

### Methods
Functions that carry out a process.

### Access modifiers
\`public\`, \`private\`, \`protected\` — control which files can access what. In robot programming we always declare instance variables \`private\` and use **getter** methods (which are \`public\`) to access them from other files.

### Return types
\`void\`, \`String\`, \`int\`, \`double\`, \`boolean\`, etc. The return type is specified after the access modifier (or after \`static\`). The method body must return a value of that type.

### Setters and getters
- **Setters** — set the value of an instance variable.
- **Getters** — return the value (since instance variables are private).

### Parameter
Something passed into a method or constructor.

### Inheritance (\`extends\`)
The \`extends\` keyword allows a class to use the methods of another class. Useful in command-based programming because you can \`extends CommandBase\` to access \`CommandBase\`'s methods.

### Superclass and child class
- A **super class** is overarching and contains methods inherited by multiple child classes.
- A **child class** inherits the super class's methods and properties while adding its own specifics.

> Example: superclass = \`Animal\`; child classes = \`Tiger\`, \`Gorilla\`, \`Bear\`, \`Shark\`.

### \`super\` keyword
Used to call superclass methods and access the super constructor.

### \`static\` keyword
Makes a method or variable belong to the class itself, not any one instance.

> Example: if class \`Number\` has \`static\` method \`getNumber()\`, you call \`Number.getNumber()\` directly — not on an instance.

### \`final\` keyword
Once a \`final\` variable is initialized with a value, it cannot be changed.
`,
    },
    {
      id: "frc-week0-department-intro",
      title: "Week 0 — Department Intro & FRC Tools",
      description:
        "What the programming sub-team does, how we code (WPILib + Java), and the core tools: roboRIO, VS Code, GitHub, SmartDashboard, and the Driver Station.",
      readTime: "15 min read",
      difficulty: "Beginner",
      order: 2,
      content: `# Week 0 — Department Intro & FRC Tools

## What we do

In Robotics, the programming department works extensively during the offseason and build season to ensure that every component on the robot is functional either autonomously or manually. Behind all of the code is the meticulous organization the programming department maintains in order to effectively complete tasks promptly.

Today we'll briefly cover some of the tools we use as FRC programmers and how the code we write gets onto the robot, plus the different aspects of our programming sub-team.

## Programming departments

The programming sub-team is divided into:

- **Robot programming** — our primary focus.
- **App development** — the scouting app we use during competitions to track other teams' stats.
- **Website development** — our team's site that showcases our accomplishments and aspirations.

App and website development are crucial for team growth and competition performance.

## How we code

The **WPI Robotics Library (WPILib)** is the standard library for FRC teams. A software library is a collection of code that can be imported into other software. WPILib contains classes and subroutines for interfacing with sensors, motor controllers, the driver station, and more.

WPILib supports two languages: **Java** and **C++**. We use Java for simplicity — it is more beginner friendly and is also covered in AP Computer Science A.

## Java and Command-Based Programming

We use Java to write our robot code. Java is a high-level, object-oriented language that supports declarative code and is especially useful for command-based programming.

Command-based programming centers on **Subsystems** and **Commands** that work together to operate real mechanisms and sensors. Think of the relationship between a subsystem and a command as analogous to the relationship between an arm (the subsystem) and arm movement (the command).

## Tools

### roboRIO

The roboRIO is the main robot controller used in FRC. It serves as the brain of the robot and runs the team's code that commands all of the other hardware.

- Analogous to a human brain — it sends "nerve signals" to the rest of the body.
- Supplies **DIO**, **PWM**, **CAN** (Controller Access Network), and **Ethernet** connectivity.
- Ethernet lets the radio connect to the roboRIO so code can be uploaded.
- **CAN** is the main protocol for talking to motor controllers; it also acts as an ID system so we know which controller corresponds to which mechanism.
- DIO ports function as digital input/output ports.

### WPILib

The standard library for FRC programming.

### VS Code

The code editor we use. WPILib has its own VS Code application that must be installed — it ships with extensions specifically useful in FRC programming. For example, the WPILib extension lets you create new commands and subsystems from a template that saves time.

### GitHub

A version control platform that houses our repositories (app development, robot, website, etc.).

### SmartDashboard

SmartDashboard automatically creates customizable indicators for each piece of data sent from your robot. Useful for analyzing or changing values such as velocity for testing.

## GitHub basics

GitHub is a platform that enables us to collaborate on code. **Version control** helps developers track and manage changes to a project's code. As a project grows, version control becomes essential — all changes are tracked and can be reverted if needed.

In robotics, each project has its own GitHub Repository. We have one for the 7419 website, one for last year's FRC robot code, and so on.

- **Repository** — contains all of your project's files and each file's revision history.
- **Branch** — a version of the repository that diverges from the main project. Lets you make changes without disrupting the main version. Once you're satisfied, you merge your branch back to main.
- **Commit** — a snapshot of your changes. Always include a message that explains what the commit is doing (e.g. "changed line X to do Y").

## GitHub Desktop quick demo

1. Open GitHub Desktop (any repo works — choose the simplest).
2. Check out a branch you can make changes to.
3. Open in VS Code and make a change to a file.
4. Commit the change in GitHub Desktop.
5. Check the remote repository to confirm your commit went through.

## Deploying code

WPILib provides tools that build and deploy our robot code onto the robot. To deploy:

1. Build the code.
2. Set the team number (e.g. **7419** or **9419** depending on which radio you're using).
3. Connect to the WiFi of the radio.
4. Deploy the code.
5. Open the Driver Station on the driver-station laptop and wait for the code to deploy.
6. If you also want to read or tune values, open SmartDashboard once the code is deployed.

> **Safety**: NEVER enable the robot until everyone in the vicinity is aware. Announce it loudly: **"ROBOT ENABLED!!"**

## Driver Station

We control FRC robots through the official **Driver Station** program, normally on the designated driver-station laptops.

Indicators on the interface:

- **Team Number** — \`Team #\`.
- **Battery Voltage** — should stay around 12 V. Below that the roboRIO won't get adequate voltage and may reboot, leaving you dead on the field.
- **Modes** — TeleOperated (driver control with joysticks) and Autonomous (autonomous commands).
- **USB connection check** — usually used for joysticks. Tells you which joystick corresponds to which port.

It is necessary that the robot is **only** enabled when EVERYONE around the robot knows you are going to enable it.
`,
    },
    {
      id: "frc-week1-environment-setup",
      title: "Week 1 — Setting Up Your Dev Environment",
      description:
        "Install WPILib's VS Code, set up GitHub Desktop, and walk through your first build/deploy and your first commit.",
      readTime: "10 min read",
      difficulty: "Beginner",
      order: 3,
      content: `# Week 1 — Basics of FRC Programming

## VS Code + WPILib

When writing FRC Java code we use the VS Code IDE supported by WPILib. The latest release for the WPILib VS Code can be found at:

> https://github.com/wpilibsuite/allwpilib/releases

Once installed, verify it is working by checking for the **WPILib icon** at the top right of VS Code.

## GitHub Desktop, account, and organization

1. Install **GitHub Desktop** — https://desktop.github.com/
2. Create a GitHub account.
3. Join the FRC 7419 GitHub organization (your team lead will invite you).

## Building and deploying code

Most of WPILib's functionality is accessible via the **WPILib command palette** at the top right of VS Code. To build and deploy:

1. Set the team number (e.g. \`7419\`).
2. Build your code.
3. Deploy your code to the roboRIO. If you aren't deploying via Ethernet, make sure you're connected to the roboRIO network.

## Driver Station

Once you've deployed your code, assuming you're connected to the robot WiFi on the driver-station laptop, you'll be able to enable the robot/system using the code you uploaded.

## First commit walkthrough

1. **Open GitHub Desktop and create a new branch.** This branch is your individual line of development that you can change without interference from other members.
2. **Publish the branch to the remote repository.** Now your branch is accessible to other members of the repo.
3. **Open the branch in VS Code.** This is so you can actually edit the code in your branch.
4. **Add a comment to any file.** For example, open \`RobotContainer.java\` and add \`// comment\`.
5. **Go back to GitHub Desktop** — your edit should appear ready to be committed. Write a short message and commit. Commits record your changes locally so you can revert at any point.
6. **Push the change to the remote repository.** Then check the remote repo to make sure your change is there: navigate to your branch, open the file, and confirm the comment shows up.

That's how you make your changes available to other people so they can branch off your code or simply view your changes.
`,
    },
    {
      id: "frc-week2-git-github",
      title: "Week 2 — Git & GitHub Deep Dive",
      description:
        "Why version control matters, how Git and GitHub fit together, and a glossary of every term you'll see day-to-day.",
      readTime: "15 min read",
      difficulty: "Beginner",
      order: 4,
      content: `# Week 2 — Git & GitHub Deep Dive

## Why is version control needed?

### Bookmarks / snapshots in history

You might be familiar with working on projects in your free time. There's a chance you made a mistake and want to revert. Spamming \`Ctrl/Command-Z\` may get you to a previous state, but it's much simpler to have **commits** — bookmarked states of a project — that you can jump between.

### Working with multiple contributors

If you have anybody working with you, sending different copies of files back and forth becomes a mess very quickly. There's no organized way to know who made what changes or which copy is the final version.

## What is Git?

Git is a version control system that introduces:

- **Multiple commits** — snapshots in time of a project.
- **Branches** — for working on separate features or separating logic (e.g. development vs. production).
- Actions like **merging** branches and **syncing** changes with cloud storage.

> **Question**: what is the advantage of branches and commits?

## Methods of using Git

### Git CLI

The most popular way of using git is through the open-source CLI, available on any OS. Follow the link and instructions to install.

### GUI clients

- **VS Code** has git features built in: writing commit messages, resolving merge conflicts, and more. Extremely convenient since this is what we'll be using and is one of the most popular editors out there.
- **SourceTree** is another popular method.
- **GitHub Desktop** — covered in Week 1.

## What is GitHub?

GitHub is an online cloud platform for hosting and storing repositories online. It's useful because it provides a clean interface and lets others contribute to your project.

> Note: you can use Git version control without ever connecting your project to a remote repository on GitHub. Other platforms exist too — GitLab, Bitbucket. (Notice how "Git" appears in their names!)

## Terms

### Repository
Contains all of your project's files and each file's revision history.

### Branch
A version of the repository that diverges from the main project. Lets you make changes without disrupting the main version. After you're satisfied with the changes you made on your local branch, you can merge them to the main version.

### Master / Main
Each repository can have one or more branches, and the main branch (the one that all changes eventually merge back to) is called \`master\` or \`main\`. This is the official working version of your project.

### HEAD
Points out the latest or last commit in the currently checked-out branch — like a pointer. The HEAD can be understood as the "current branch": when you switch branches with \`checkout\`, the HEAD moves to the new branch.

### Remote
The remote repository (not local) that is shared with all team members who use it to exchange changes. Hosted on a server. Can be connected to your local clones so you can sync up.

### Checkout
The command used to switch between branches.

### Origin
A shorthand name for the remote repository that a project was originally cloned from.

### Fetching
Adding changes from the remote repository to your own local branch without committing them. Lets you review changes before applying them.

### Pulling
Fetching **and** merging changes from the remote into your local branch. Do this so your local stuff stays up to date.

### Committing
Saving changes you made to your local repository/branch. Always write a short description of what you changed.

### Pushing
Sends recent commit history from your local repository up to GitHub. Simple if you're the only one working on the repo. If others are too, you may need to **pull** before you can push.

### Merge
Takes the independent lines of development created by \`git branch\` and integrates them into a single branch. May cause merge conflicts.

### Pull / merge request
Displays the differences you made in a separate branch (your topic branch) compared to the main branch. If you want to merge your code into main, the pull request shows what changes you made.

### Merge conflicts
Arise when two people change the same lines in a file, or one developer deletes a file while another is modifying it. Git can't determine which version is correct, so it requires human intervention. Must be manually resolved before merging proceeds.

### Stashing
\`git stash\` lets you switch branches even if you aren't done working on a different branch and don't want to commit yet.

### Clone
Creates a local copy of a remote repository. Lets you make edits locally rather than directly in the source files of the origin.

### Git ignore
Used to specify which files Git should leave untracked. If files are already being tracked, the \`.gitignore\` won't affect them.
`,
    },
    {
      id: "frc-week3-command-based",
      title: "Week 3 — Command-Based Programming",
      description:
        "Subsystems and commands explained, walk through building a DriveBaseSubsystem, then combine commands with command groups.",
      readTime: "20 min read",
      difficulty: "Intermediate",
      order: 5,
      content: `# Week 3 — Command-Based Programming

Before diving in, it's important to understand what subsystems and commands are. The relationship between a robot, a subsystem, and a command is analogous to your body, your leg, and the motion of walking: the leg is a component of your body, and walking is a function the leg carries out. Similarly, a **subsystem** is a component of a robot, and a **command** is a function that subsystem carries out.

When programming a robot you must develop code for each individual "subsystem". For example, if a robot uses an elevator system to climb, you'd write the code for an "elevator subsystem". In this lesson you'll learn how to write basic code for a **drive base subsystem** — the same logic applies to more complex subsystems.

You can think of it like trying to use a limb: the actual signals from your brain to control your arm are extremely complicated, but a subsystem makes it easy to control through abstracted functions like move up and down.

## Commands and Subsystems

### Creating a new command or subsystem in WPILib

The easiest way to create a Command or Subsystem in a WPILib project is to right-click a folder and select the bottommost option titled **"Create a new class/command"**. After selecting it, you'll be prompted to choose:

- Subsystem
- Subsystem (New)
- Command
- Command (New)

Enter the name of your command/subsystem and click enter.

## Building a DriveBaseSubsystem

One of the most common subsystems in FRC is the drive base subsystem, because essentially all robots need a drive base to move.

A DriveBaseSubsystem typically consists of:

- 4 motors
- 2 right motors
- 2 left motors

That's basically it. Now let's actually write some code.

### 1. Empty constructor

\`\`\`java
public DriveBaseSubsystem() {
}
\`\`\`

> **Remember**: NEVER add any parameters to a subsystem constructor!

### 2. Create motor instance variables

Now we create instances of each of the motors that our DriveBaseSubsystem will use (typically four \`TalonFX\` or \`CANSparkMax\` objects, two for left and two for right).

### 3. Initialize them in the constructor

Inside the constructor, assign each motor variable a new motor controller object using its CAN id. Set the factory default config and invert the right side as needed:

- \`configFactoryDefault()\` — resets the motor controller to known defaults.
- \`setInverted(...)\` — the right motors are no longer inverted by default, so you must do it manually.

> You don't need to deeply understand these calls; just always include them when creating a DriveBase Subsystem.

### 4. Getter and setter methods

The most basic functions you should always incorporate into a subsystem class are **getters** and **setters** — getting the motors and setting their power values.

Replicate the getter for each of the 4 motors. Don't worry about "mast" and "follow" stuff yet; just make sure you understand the process of creating getter methods for variables you want to use in different files.

For setters, since both motors on either the left or right side should have the same power, you only need two setters: one for each side (e.g. \`setLeftPower(double power)\` and \`setRightPower(double power)\`).

### 5. Brake / coast methods

Use the \`NeutralMode\` class. The structure is the same as the setter methods — one method for brake, one for coast.

In other classes you can call brake or coast as needed. For example, when moving the robot around for tuning you want it in coast mode so it's easy to push.

That's the basic structure of a DriveBase Subsystem. Of course there are more advanced functionalities, but this is the theoretical base you build on. A lot of this code can be optimized (e.g. putting the two motors on the same side in a motor controller group, or creating methods that operate on all four at once), but this is enough for now.

## Using the subsystem in a command

Now we'll use the methods we've written to operate the four motors through an Xbox controller.

### Pass the subsystem and joystick into the command

For the command we need a DriveBase subsystem to actually work with, plus a joystick. Since the robot is controlled with a joystick, we'll use the joystick input to set the left and right power for the subsystem.

Create instance variables for the subsystem and joystick, then set them in the constructor.

### Override the lifecycle methods

Each command has these lifecycle methods:

- **\`initialize()\`** — the starting state of the command, called once every time the command is scheduled. We want the starting state to be coast mode.
- **\`execute()\`** — called repeatedly while the command is scheduled. Holds the work that must run continually. Since we want the drive base to be continuously fed input from the joystick, we use joystick input to set motor output here.
- **\`end()\`** — called when the command finishes. We want the drive base to stop moving, so we set the power for all of the motors to 0.

That's it. We've created a drive base subsystem and a tank drive command — we can now move the drive base around with a controller. To actually use the command, you'll wire it up in **RobotContainer**, which is covered later.

## Command Groups

A **command group** is exactly what it sounds like: a group of commands.

In FRC programming we use command groups for actions that need to occur in a specific, pre-determined order. For instance, when programming an autonomous command, list out all the actions you want the robot to perform and create a command group of individual commands for each action.

WPILib offers several useful command-group options. The most elementary are below — for a comprehensive list, see WPILib's convenience features page.

### SequentialCommandGroup

Runs commands sequentially: each command listed executes one after the other. A SequentialCommandGroup only ends if all of its commands terminate. If one command has no definitive end, your program will not terminate — undesirable!

### ParallelCommandGroup

Runs commands in parallel — at the same time. The group only terminates once each component command terminates.

### ParallelRaceGroup

Like ParallelCommandGroup, but conditional: the group terminates as soon as **any one** of its commands terminates. Useful when you want to perform an action alongside another action but don't need to wait for all of them.

### ParallelDeadlineGroup

Gives the programmer more flexibility: the group runs in parallel until a specified "deadline" command terminates.

> **Note**: Robot programming is about getting creative and testing your options. It's totally fine to combine command groups — for instance, running several commands sequentially while two of them run in parallel. This is called a "Recursive Composition" or **nested command groups**.
`,
    },
    {
      id: "frc-week4-advanced-robot-code",
      title: "Week 4 — Advanced Robot Code",
      description:
        "Wire and code motor controllers, sensors (limit switches, encoders, Motion Magic), joystick + button bindings, and SmartDashboard.",
      readTime: "15 min read",
      difficulty: "Intermediate",
      order: 6,
      content: `# Week 4 — Advanced Robot Code

This week ties code to electrical: wiring motors and motor controllers, then writing the code that drives them, reads sensors, and surfaces values on SmartDashboard.

## Brake / coast and motor power

### What are brake and coast?

Motor controllers can be braked or coasted:

- **Braked** — when no power is applied, the controller actively prevents the motor from moving (even when other forces are applied to it).
- **Coasted** — when no power is applied, the motor is free to move due to other forces.

Whether a controller is coasted or braked is set with \`setNeutralMode\`. The method takes one parameter — the neutral mode to use.

## Using Phoenix Tuner / Rev Client for CAN IDs

CAN IDs are how we differentiate motor controllers on the CAN loop. Use **Phoenix Tuner** (CTRE) or **Rev Client** (REV Robotics) to:

- Identify devices currently on the bus.
- Assign or reassign CAN IDs.
- Manage device firmware.

Practice giving each motor controller a unique CAN ID so your code can address them unambiguously.

## Sensors

### Limit switches

Switches that, when pressed, return a boolean. Used to limit parts of the robot — for example, to stop an elevator from breaking itself by stopping it when it reaches the top.

### Encoders

Sensors attached to a motor that report position and velocity — they "tell the motors stuff" your code needs to know.

### Motion Magic

A motion-profiling control mode (CTRE) that smoothly moves a motor to a target position with controlled acceleration and cruise velocity. Great for moving mechanisms to setpoints.

## Practice

Wire electrical boards and program functional motors to put it all together.

## Joystick input + power

### Button bindings (Xbox controller)

Button bindings let us bind certain commands to a button on the Xbox controller (\`A\`, \`B\`, \`LeftY\`, \`RightY\`, etc.). This is how a button press triggers a scheduled command.

### Power scaling

Multiply joystick power by a coefficient to reduce or increase its value. You generally want to **decrease** because most values are either 0 to 1 (triggers) or -1 to 1 (joysticks) and full output is rarely safe to start with.

## SmartDashboard (basic use)

Display different values on SmartDashboard:

- Booleans (e.g. limit switch pressed?)
- Text
- Integers, doubles, etc.

Organize the **Shuffleboard** layout, and use display widgets — graphs, bars, analog dials, sliders — to make data easy to read at a glance.

## Coding motor controllers / sensors

Motors on the robot are controlled via motor controllers. Every motor controller has a unique CAN id, which differentiates it from other devices on the CAN loop. To control a motor controller through code, create an object of the corresponding motor controller class:

\`\`\`java
TalonFX talon       = new TalonFX(canId);     // for Talons (CTRE)
CANSparkMax sparkMax = new CANSparkMax(canId, MotorType.kBrushless); // for Spark Maxes
\`\`\`

The argument passed into the constructor is its CAN id.

The most basic method on a motor controller is to set its power. This is done with the \`set\` method, which takes:

- **control mode** — what you want to set (usually \`PercentOutput\`).
- **demand** — the value to set. With \`PercentOutput\`, the demand is the motor's power as a decimal from \`-1\` to \`1\`.
`,
    },
  ],
};

const file = JSON.parse(readFileSync(FILE, "utf8"));
const section = file.sections.find((s) => s.id === SECTION_ID);
if (!section) {
  console.error(`Section "${SECTION_ID}" not found`);
  process.exit(1);
}

const existingIdx = section.units.findIndex((u) => u.id === UNIT_ID);
if (existingIdx >= 0) {
  section.units[existingIdx] = unit;
  console.log(`Replaced existing unit "${UNIT_ID}".`);
} else {
  section.units.push(unit);
  console.log(`Appended new unit "${UNIT_ID}".`);
}

const tmp = `${FILE}.tmp`;
writeFileSync(tmp, JSON.stringify(file, null, 2), "utf8");
renameSync(tmp, FILE);

const lessonCount = unit.lessons.length;
console.log(
  `Wrote ${lessonCount} lesson(s) to ${SECTION_ID} > ${UNIT_ID}: ` +
    unit.lessons.map((l) => l.id).join(", "),
);
