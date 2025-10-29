# Link-in-Bio Landing Page with AI Chat

A modern, professional link-in-bio landing page with an integrated AI-powered chat feature. Built with React, Express, and OpenAI.

## Project Overview

This is a single-page web application that serves as a personal link hub similar to Linktree, but with an innovative AI chat interface where visitors can ask questions about you or your links.

## Features

- **Professional Landing Page**: Clean, minimal design with profile section and customizable links
- **Link Cards**: Beautiful cards with smooth hover effects and external link functionality
- **AI Chat Interface**: Interactive chat powered by OpenAI GPT-5-mini
- **Conversation History**: Chat maintains context across multiple messages
- **Error Handling**: Graceful error states with retry functionality
- **Responsive Design**: Mobile-first design that works beautifully on all devices
- **Modern UI**: Built with Shadcn UI components and Tailwind CSS

## Technology Stack

### Frontend
- React with TypeScript
- Tailwind CSS for styling
- Shadcn UI component library
- TanStack Query for data fetching
- Wouter for routing

### Backend
- Express.js server
- OpenAI API integration via Replit AI Integrations
- File-based link storage (links.json)

## Project Structure

```
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── chat-message.tsx       # Individual chat message bubble
│   │   │   ├── chat-section.tsx       # Main chat interface
│   │   │   ├── link-card.tsx          # Link card component
│   │   │   ├── typing-indicator.tsx   # Chat typing animation
│   │   │   └── ui/                    # Shadcn UI components
│   │   ├── pages/
│   │   │   ├── home.tsx               # Main landing page
│   │   │   └── not-found.tsx          # 404 page
│   │   ├── App.tsx                    # Root component
│   │   └── index.css                  # Global styles
├── server/
│   ├── openai.ts                      # OpenAI integration
│   ├── routes.ts                      # API endpoints
│   └── index.ts                       # Server entry point
├── shared/
│   └── schema.ts                      # Shared TypeScript types
├── links.json                         # Editable links configuration
└── design_guidelines.md               # Design system documentation
```

## Customization

### Editing Your Links

To customize the links displayed on your page, edit the `links.json` file in the root directory:

```json
[
  {
    "label": "Your Link Name",
    "url": "https://your-url.com"
  }
]
```

### Personalizing Profile Information

Edit `client/src/pages/home.tsx` to update:
- Your name (currently "Your Name Here")
- Your bio text
- Avatar (replace fallback with actual image)

### Customizing AI Responses

The AI assistant's personality and knowledge can be customized in `server/openai.ts` by modifying the system prompt.

## API Endpoints

### GET /api/links
Returns all links from `links.json`

**Response:**
```json
[
  {
    "label": "string",
    "url": "string"
  }
]
```

### POST /api/chat
Handles chat messages with full conversation history

**Request:**
```json
{
  "messages": [
    {
      "id": "string",
      "role": "user" | "assistant",
      "content": "string",
      "timestamp": number
    }
  ]
}
```

**Response:**
```json
{
  "reply": "string"
}
```

## Development

The application runs on port 5000 and is configured with:
- Hot module replacement (HMR) for fast development
- TypeScript for type safety
- ESLint for code quality

## OpenAI Integration

This project uses Replit AI Integrations for OpenAI access, which:
- Provides OpenAI-compatible API access without requiring your own API key
- Charges are billed to your Replit credits
- Uses the GPT-5-mini model for efficient, cost-effective responses

## Design Philosophy

The design follows modern web design principles:
- **Minimalism**: Clean, focused interface with generous white space
- **Accessibility**: Proper contrast ratios and keyboard navigation
- **Responsiveness**: Mobile-first design approach
- **Consistency**: Unified color palette and spacing system
- **Delight**: Smooth animations and hover effects

## Color Scheme

The application uses a professional blue accent color with a neutral gray palette:
- Primary: Blue (#3B82F6 - hsl(217, 91%, 60%))
- Background: White/Dark gray
- Text: Dark gray/Light gray
- Muted: Light gray backgrounds for secondary elements

## Recent Changes

- Implemented full conversation history for chat context
- Added error handling with toast notifications
- Fixed button sizing to use Shadcn's provided sizing
- Added retry functionality for failed API calls
- Improved text contrast for chat messages
