'use client'

import dynamic from 'next/dynamic'

// The chat assistant is a large client component that isn't needed to show
// the page. Loading it after hydration (client-only) keeps it out of every
// page's initial JavaScript, and avoids a server/client timestamp mismatch.
const ChatWidget = dynamic(() => import('@/components/ChatWidget'), { ssr: false })

export default function ChatWidgetLazy() {
  return <ChatWidget />
}
