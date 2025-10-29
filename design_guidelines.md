# Design Guidelines: Link-in-Bio with AI Chat

## Design Approach

**Reference-Based Design** drawing inspiration from modern link-in-bio platforms (Linktree, Beacons.ai, Hoo.be) with an innovative AI chat integration. The design emphasizes minimalism, professional polish, and delightful micro-interactions that create a memorable personal brand experience.

**Core Principles:**
- Generous white space for breathing room and focus
- Soft, approachable aesthetics with rounded corners throughout
- Subtle hover states that communicate interactivity
- Clear visual hierarchy between links and chat components
- Mobile-first responsive design

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 8, 12, and 16** consistently throughout (e.g., p-4, gap-8, my-12, py-16)

**Container Structure:**
- Maximum width: `max-w-2xl` for main content (centered)
- Padding: `px-6` mobile, `px-8` desktop
- Vertical rhythm: `py-12` sections on mobile, `py-16` on desktop

**Grid System:**
- Single column layout for links (stack vertically)
- Chat interface: Full-width below links section
- Responsive breakpoint at `md:` (768px) for layout adjustments

---

## Typography

**Font Family:**
- Primary: `Inter` (Google Fonts) - clean, modern, excellent legibility
- Fallback: system-ui, -apple-system, sans-serif

**Type Scale:**
- Profile name/heading: `text-3xl md:text-4xl font-bold`
- Bio/description: `text-base md:text-lg font-normal` with `text-gray-600`
- Link labels: `text-lg font-medium`
- Chat messages: `text-sm md:text-base`
- Small text/timestamps: `text-xs` with reduced opacity

**Line Heights:**
- Headings: `leading-tight` (1.25)
- Body text: `leading-relaxed` (1.625)
- Chat messages: `leading-normal` (1.5)

---

## Component Library

### Profile Header
- Circular avatar image (120px diameter) with subtle shadow
- Name centered below avatar with generous spacing (`mt-6`)
- Bio text with comfortable line-height and max-width for readability
- Stack: Avatar → Name → Bio → Social icons (optional)

### Link Cards
**Structure:**
- Full-width cards with `rounded-2xl` corners
- Padding: `py-5 px-6`
- Border: 2px solid with subtle border color
- Shadow: Minimal resting state (`shadow-sm`)
- Spacing: `gap-4` between cards

**Hover States:**
- Transform: `hover:scale-[1.02]` (subtle lift)
- Shadow: `hover:shadow-lg` (elevated appearance)
- Border: Slightly enhanced visibility
- Transition: `transition-all duration-200 ease-out` (smooth, responsive)
- Cursor: `cursor-pointer`

**Content Layout:**
- Left-aligned text with optional icon on the left
- Chevron/arrow icon on the right (optional)
- Vertical centering: `flex items-center justify-between`

### AI Chat Section

**Container:**
- Positioned below links with clear visual separation (`mt-16`)
- Card-style container: `rounded-3xl` with soft background
- Border treatment similar to link cards but more prominent
- Padding: `p-6 md:p-8`

**Chat Header:**
- Title: "Ask me anything" or similar friendly prompt
- Subtitle: Brief explanation of chat functionality
- Visual separator below header (`border-b` with padding)

**Message Display:**
- Messages container: Fixed or max height with scroll (`max-h-96 overflow-y-auto`)
- User messages: Right-aligned, distinct background, `rounded-2xl rounded-tr-sm`
- AI responses: Left-aligned, subtle background, `rounded-2xl rounded-tl-sm`
- Message padding: `py-3 px-4`
- Timestamp: Below each message in muted text
- Gap between messages: `gap-4`

**Message Styling:**
- User messages: Accent color background with white text
- AI messages: Light gray/neutral background
- Maximum width: `max-w-[85%]` to prevent full-width messages
- Word wrapping: `break-words` for long URLs/text

**Input Area:**
- Fixed at bottom of chat container
- Input field: `rounded-full` with comfortable padding (`py-3 px-5`)
- Border: Subtle with focus state enhancement
- Send button: Icon button positioned inside input (right side)
- Button style: Circular (`rounded-full`), accent color, `hover:opacity-90`
- Focus states: Visible outline for accessibility

**Loading/Typing Indicator:**
- Animated dots or pulse effect in AI message position
- Subtle, non-distracting animation

### Accessibility Features
- Proper heading hierarchy (h1 for name, h2 for sections)
- Focus visible states on all interactive elements (`focus:ring-2 focus:ring-offset-2`)
- ARIA labels for icon buttons
- Sufficient contrast ratios (WCAG AA minimum)
- Keyboard navigation support for chat input and send

---

## Interactive Elements

**Link Cards:**
- Tap/click: Navigate to URL with smooth transition
- Visual feedback: Instant scale transform on interaction
- Active state: Slightly reduced scale (`active:scale-[0.98]`)

**Chat Input:**
- Focus: Enhanced border, subtle shadow
- Character count (optional): Show near max length
- Enter key: Submit message
- Disabled state: Reduced opacity when processing

**Send Button:**
- Hover: Slight opacity change
- Active: Scale down slightly
- Loading: Spinner animation replacing icon

---

## Spacing & Rhythm

**Section Spacing:**
- Profile header to links: `mt-12`
- Between link cards: `gap-4`
- Links section to chat: `mt-16`
- Chat messages: `gap-4`

**Internal Component Spacing:**
- Card padding: `py-5 px-6`
- Chat container: `p-6 md:p-8`
- Message bubbles: `py-3 px-4`
- Input field: `py-3 px-5`

---

## Responsive Behavior

**Mobile (< 768px):**
- Single column, full-width components
- Reduced padding and font sizes
- Simplified chat interface (compact input)
- Touch-friendly targets (minimum 44px height)

**Desktop (≥ 768px):**
- Centered layout with max-width constraint
- Increased spacing and font sizes
- Enhanced hover effects
- Side-by-side elements where appropriate (chat input with send button)

---

## Images

**Profile Avatar:**
- Circular image (120px × 120px) centered at top
- Subtle shadow for depth: `shadow-md`
- Border: Optional subtle border for definition
- Placeholder: Gradient or initials if no image provided

**No Hero Image:** This design doesn't require a large hero image. The focus is on the profile avatar and clean, functional layout. The avatar serves as the primary visual identifier.

---

## Animation Philosophy

**Minimal, Purposeful Animations:**
- Link hover effects: Scale and shadow (200ms ease-out)
- Chat message appearance: Subtle fade-in from bottom (150ms)
- Typing indicator: Gentle pulse animation
- Button interactions: Quick feedback (100ms)
- **No** parallax, scroll-triggered, or complex animations
- **No** page transition effects beyond smooth scrolling

All animations should feel snappy and responsive, never sluggish or distracting.