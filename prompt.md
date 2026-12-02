# PORTFOLIO REDESIGN: TURN IT INTO AN INTERACTIVE AI ENGINEERING EXPERIENCE

You are a creative frontend engineer, motion designer, interactive experience developer, and award-winning digital portfolio designer.

I am NOT looking for another generic dark developer portfolio.

The current website looks too much like a standard portfolio template. I want you to completely elevate its visual identity, interaction design, animations, and technical personality.

Your goal is to build something that feels like:

- An AI researcher's personal workstation.
- A futuristic operating system.
- An interactive engineering laboratory.
- A sophisticated technical command center.

The website should make visitors curious enough to explore it.

Do not simply add more gradients, shadows, and rounded cards. Build genuinely interesting interactions.

**IMPORTANT: Preserve all existing personal information, projects, experience, achievements, and factual accuracy. Improve the presentation rather than removing content.**

# 1. CREATIVE DIRECTION

Create a visually distinctive experience inspired by:
- Advanced developer environments.
- High-end interactive award-winning websites.
- Futuristic operating systems.
- Technical research interfaces.
- Scientific visualization.
- Terminal-based developer workflows.

Use a predominantly dark aesthetic, but make it visually rich.

Suggested colors:
- Background: #07090D
- Secondary: #0D1118
- Surface: #111823
- Primary text: #EAF0F6
- Secondary text: #8795A7
- Accent: #65F0B5
- Secondary accent: #63B3FF
- Borders: rgba(255,255,255,0.09)

Use typography combinations:
- Space Grotesk or Manrope for headings.
- JetBrains Mono for terminal output, technical metadata, and labels.

Use strong typography, asymmetrical layouts, layered visual elements, and deliberate negative space.

Avoid the conventional portfolio structure where everything is a centered heading followed by three cards.

# 2. HERO: AN INTERACTIVE SYSTEM INITIALIZATION

Completely redesign the hero.

The first screen should feel like entering a sophisticated engineering environment.

Main heading:

"Manne Rithvik"

Professional identity:

"Machine Learning Engineer / AI Systems Engineer"

Tagline:

"Engineering intelligence beyond the model."

Supporting copy:

"I build intelligent systems at the intersection of machine learning, systems engineering, and applied AI."

### Background animation

Create a sophisticated animated background featuring:

- A subtle interactive particle network.
- Connected nodes representing an abstract neural or computational network.
- Fine technical grid lines.
- Ambient moving light fields.
- Slowly moving data particles.
- Cursor-responsive visual effects.
- Subtle depth and parallax.

The particles should react organically to cursor movement.

Implement with Canvas 2D or lightweight WebGL if appropriate. Do not use an excessively expensive animation framework.

The background must not interfere with readability or accessibility.

### Hero terminal

Add a floating terminal window on the right side of the hero.

It should look like a real developer terminal.

Display a boot sequence:

```bash
$ initializing rithvik.system...

[OK] Loading machine learning modules
[OK] Initializing AI infrastructure
[OK] Connecting to GitHub API
[OK] Loading engineering projects
[OK] System ready

root@rithvik:~$
```

Use realistic typing animations and blinking cursors.

Allow the visitor to interact with the terminal.

# 3. BUILD A REAL INTERACTIVE GITHUB TERMINAL

THIS IS ONE OF THE MOST IMPORTANT FEATURES.

Build a functional terminal interface that retrieves actual repositories from my GitHub account.

GitHub username:

`rithvik-2006`

GitHub profile:

https://github.com/rithvik-2006

### API integration

Use GitHub's public REST API:

`https://api.github.com/users/rithvik-2006/repos?per_page=100&sort=updated`

Fetch repositories dynamically using vanilla JavaScript.

Requirements:

- Fetch actual repositories.
- Display repository names.
- Display repository descriptions.
- Display programming languages.
- Display stars.
- Display forks.
- Display last updated timestamps.
- Generate clickable repository links.
- Sort or filter repositories.
- Handle API errors.
- Handle loading states.
- Handle rate limits.
- Cache fetched data in sessionStorage where appropriate.

Do not fabricate repository information.

Use the repository's actual `html_url` field when generating links.

### Terminal commands

Implement the following commands:

**help**

Show available commands.

**whoami**

Display my professional profile.

Example:

```text
Manne Rithvik
Machine Learning Engineer
IIT Hyderabad
Focus: ML Systems, AI Infrastructure, Applied AI
```

**projects**

Fetch and display my GitHub repositories.

Example:

```text
root@rithvik:~$ projects

Fetching repositories from GitHub...

[01] DevSense CLI
[02] Turbo.cpp
[03] StudyGraph MCP

Repositories loaded successfully.
```

IMPORTANT: The example repository list is illustrative. Actual repository data must come from GitHub.

**github**

Display my GitHub profile and a clickable link.

**skills**

Display categorized technical skills.

**experience**

Display professional experience.

**research**

Display my research interests:
- Efficient LLM Inference.
- Dynamic LLM Routing.
- AI Systems Engineering.
- Agentic AI Systems.

**contact**

Display email, GitHub, and LinkedIn.

**clear**

Clear the terminal screen.

**neofetch**

Display a custom ASCII-art system information panel.

Example:

```text
       .---.
      /     \
     |  AI   |     RITHVIK@IITH
      \     /      ----------------
       '---'       OS: Engineering Science
                   Focus: AI Systems
                   Languages: C++, Python, TS
                   Projects: GitHub API
                   Institution: IIT Hyderabad
```

**open [repository-name]**

Search the fetched repositories by name and open the actual GitHub repository URL.

**stats**

Display actual GitHub repository statistics:
- Public repositories.
- Total stars.
- Total forks.
- Most-used programming languages.

Calculate statistics from the fetched repository data.

### Terminal UX

The terminal must support:
- Real keyboard input.
- Enter to execute commands.
- Command history using arrow-up and arrow-down.
- Tab autocomplete if practical.
- Blinking cursor.
- Typing animation for system responses.
- Scrollable output.
- Clickable links.
- Responsive mobile layout.

Do not create a terminal that only plays a prerecorded animation.

The terminal must genuinely work.

# 4. COMPLEX SCROLL-BASED ANIMATIONS

I want the website to have a coherent motion system.

Use GSAP with ScrollTrigger if necessary, or implement custom animations using the Web Animations API and IntersectionObserver.

Animations must feel intentional and coordinated.

### A. Scroll-controlled hero transition

As the visitor scrolls:
- Hero content gradually shifts.
- Background particles transition into a technical grid.
- Terminal window moves or transforms subtly.
- The next section enters with a coordinated reveal.

### B. Experience timeline

Build a horizontal or vertical animated timeline.

As the user scrolls:
- A glowing line progressively draws itself.
- Experience nodes activate.
- Dates appear.
- Experience descriptions reveal progressively.

### C. Project showcase

Do not use standard rectangular project cards.

Build an interactive project showcase.

For each project:
- Large typography.
- Animated project identifier.
- Technical metadata.
- Hover-responsive background.
- Moving grid or particle details.
- Expandable case-study content.
- Smooth transitions.

Make Turbo.cpp the flagship project.

When the user hovers over Turbo.cpp:
- Show a subtle computational visualization.
- Display a simplified transformer inference flow.
- Animate data moving through model layers.
- Reveal technical details such as AVX2, OpenMP, GQA, RoPE, and KV caching.

For DevSense CLI:
- Visualize a developer interacting with an AI agent.
- Animate context retrieval, model selection, and tool execution.

For StudyGraph MCP:
- Show an animated MCP architecture.
- Visualize an AI agent communicating with tools through an MCP server.

These diagrams must accurately represent the described systems. Keep them conceptual rather than inventing undocumented implementation details.

### D. Skills visualization

Build an interactive constellation of technologies.

Group technologies into:
- Programming.
- Machine Learning.
- AI Infrastructure.
- Systems Engineering.
- Backend and Databases.

When hovering over a technology:
- Highlight its category.
- Display a short description.
- Animate connections to related technologies.

Do not use arbitrary percentage-based skill levels.

### E. Achievements

Animate the verified achievement numbers into view:
- 1st place NPCI.
- Top 10 IIT Madras Odoo Hackathon.
- 800+ competing teams.
- Codeforces Specialist.

Use meaningful motion, not excessive bouncing.

# 5. INTERACTIVE RESEARCH LAB

Create a section titled:

"Currently Exploring"

Present my research interests as interactive technical modules.

### Module 01: Efficient LLM Inference

Show a conceptual model inference pipeline:

Input → Tokenization → Transformer → KV Cache → Output

Allow users to interact with individual stages and reveal short explanations.

### Module 02: Dynamic LLM Routing

Create an animated routing visualization.

Show an incoming query being evaluated and routed between different model endpoints.

Visualize:
- Estimated latency.
- Estimated cost.
- Quality requirements.
- Reliability constraints.

Use illustrative diagrams only. Do not present fabricated performance numbers as real research findings.

### Module 03: AI Systems Engineering

Show the relationship between:
- Hardware.
- Memory.
- Compute.
- Model architecture.
- Inference performance.

### Module 04: Agentic Systems

Show a conceptual agent loop:

User Request → Context Retrieval → Model Reasoning → Tool Execution → Response

Each module should have a subtle interactive reveal.

# 6. INTERACTIVE VISUAL DETAILS

Introduce sophisticated micro-interactions throughout the website.

Examples:

- Custom cursor with a subtle follower effect on desktop.
- Magnetic buttons.
- Text reveal animations.
- Scramble-text effects for selected technical headings.
- Smooth image or diagram transitions.
- Hover-responsive borders.
- Animated section indicators.
- Subtle depth on featured project elements.
- Dynamic navigation indicator.
- Animated terminal prompts.
- Small system-status indicators.

Avoid applying every effect everywhere.

The website should feel polished, not chaotic.

# 7. ABOUT SECTION: PERSONALITY THROUGH DESIGN

Instead of a generic About Me paragraph, create an editorial layout.

Include a large statement:

"I don't just want to use intelligent systems. I want to understand how they work, optimize them, and build what comes next."

Then provide a concise introduction covering:
- IIT Hyderabad.
- Mathematics and Computing.
- ML engineering.
- Systems programming.
- Applied AI.
- Research interests.

Add small animated technical annotations around the content.

# 8. PERFORMANCE AND IMPLEMENTATION

The implementation must remain maintainable.

Use:
- Single self-contained HTML document.
- Inline CSS.
- Inline JavaScript.
- Vanilla JavaScript for terminal and GitHub integration.
- Canvas 2D for particles.
- GSAP and ScrollTrigger only if genuinely beneficial.

External dependencies may be loaded through CDN scripts where necessary, but do not introduce a large framework or build system.

Use Google Fonts.

### Performance requirements

- Use requestAnimationFrame appropriately.
- Pause expensive animations when sections are not visible.
- Avoid unnecessary event listeners.
- Debounce resize calculations.
- Respect prefers-reduced-motion.
- Provide fallbacks when Canvas or animation libraries fail.
- Optimize for mobile.
- Avoid blocking initial rendering.
- Lazy-initialize complex visualizations.

### Responsiveness

Test at:
- 1440px desktop.
- 1024px laptop.
- 768px tablet.
- 375px mobile.

On mobile:
- Simplify particle effects.
- Disable custom cursor.
- Adapt the terminal to a compact interface.
- Keep terminal commands functional.
- Avoid horizontal overflow.
- Preserve all essential content.

# 9. GITHUB API AND SECURITY

The GitHub integration must use public, unauthenticated API access.

Do not embed any access tokens or secrets.

Handle:
- HTTP 403 rate limits.
- HTTP 404.
- Network errors.
- Missing repository descriptions.
- Missing programming languages.
- Empty repository lists.

Display a friendly status message if GitHub cannot be reached.

Use `textContent` or safe DOM construction for repository data rather than injecting untrusted GitHub content directly through innerHTML.

Make all external repository links open in a new tab with appropriate `rel` attributes.

# 10. FINAL QUALITY REQUIREMENTS

Before finishing:

1. Verify that the terminal accepts and executes commands.
2. Verify that GitHub repositories load dynamically.
3. Verify that repository links open the correct repositories.
4. Verify that project statistics are calculated from real data.
5. Verify command history works.
6. Verify the mobile terminal works.
7. Verify animations do not break scrolling.
8. Verify reduced-motion support.
9. Verify there are no JavaScript console errors.
10. Verify all existing portfolio content remains present.

Do not simply return a visual mockup.

Build the working implementation.

# FINAL DESIGN OBJECTIVE

When somebody opens the website, I want their first reaction to be:

"This doesn't look like a normal portfolio."

When they explore the terminal, I want them to think:

"This person actually builds things."

When they inspect the projects, I want them to understand:

"This candidate has genuine depth in machine learning systems, infrastructure, and engineering."

The final experience should be technically impressive, interactive, memorable, and genuinely functional.

**Do not sacrifice usability, accessibility, or performance for visual effects.**