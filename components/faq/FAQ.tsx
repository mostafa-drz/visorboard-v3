'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface FAQItem {
  question: string;
  answer: string;
}

interface FAQProps {
  items?: FAQItem[];
  title?: string;
  className?: string;
}

// Parse markdown content into FAQ items
function parseFAQMarkdown(content: string): FAQItem[] {
  const items: FAQItem[] = [];
  const lines = content.split('\n');
  
  let currentQuestion = '';
  let currentAnswer: string[] = [];
  let inAnswer = false;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    
    // Skip title and empty lines
    if (line.startsWith('#') || line === '') {
      continue;
    }
    
    // Check if line is a question (starts with ##)
    if (line.startsWith('## ')) {
      // Save previous FAQ item if exists
      if (currentQuestion && currentAnswer.length > 0) {
        items.push({
          question: currentQuestion,
          answer: currentAnswer.join('\n').trim(),
        });
      }
      
      // Start new FAQ item
      currentQuestion = line.replace(/^##\s+/, '');
      currentAnswer = [];
      inAnswer = true;
    } else if (inAnswer && line) {
      // Add line to current answer
      currentAnswer.push(line);
    }
  }
  
  // Add last FAQ item
  if (currentQuestion && currentAnswer.length > 0) {
    items.push({
      question: currentQuestion,
      answer: currentAnswer.join('\n').trim(),
    });
  }
  
  return items;
}

export function FAQ({ items, title = 'FAQs', className }: FAQProps) {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const toggleItem = (index: number) => {
    setExpandedItems((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(index)) {
        newSet.delete(index);
      } else {
        newSet.add(index);
      }
      return newSet;
    });
  };

  // If no items provided, try to load from markdown file
  const [faqItems, setFaqItems] = useState<FAQItem[]>(items || []);

  // Load FAQ data from markdown file if items not provided
  useEffect(() => {
    if (!items || items.length === 0) {
      fetch('/data/faqs.md')
        .then((res) => res.text())
        .then((text) => {
          const parsed = parseFAQMarkdown(text);
          setFaqItems(parsed);
        })
        .catch((err) => {
          console.error('Error loading FAQ data:', err);
        });
    }
  }, [items]);

  if (faqItems.length === 0) {
    return null;
  }

  return (
    <div className={cn('w-full', className)}>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-[200px_1fr] lg:grid-cols-[250px_1fr]">
        {/* Title Section */}
        <div>
          <h2 className="text-4xl font-bold text-foreground">{title}</h2>
        </div>

        {/* FAQ Items */}
        <div className="space-y-0">
          {faqItems.map((item, index) => {
            const isExpanded = expandedItems.has(index);
            
            return (
              <div key={index} className="border-b border-border last:border-b-0">
                <button
                  onClick={() => toggleItem(index)}
                  className="flex w-full items-start justify-between gap-4 py-6 text-left transition-colors hover:text-foreground/80"
                  aria-expanded={isExpanded}
                >
                  <span className="flex-1 text-lg font-bold text-foreground">
                    {item.question}
                  </span>
                  <div className="flex-shrink-0">
                    {isExpanded ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground" />
                    )}
                  </div>
                </button>
                
                {isExpanded && (
                  <div className="pb-6">
                    <div className="prose prose-sm prose-gray max-w-none text-sm leading-relaxed text-muted-foreground">
                      <ReactMarkdown
                        components={{
                          p: ({ children }) => <p className="mb-0">{children}</p>,
                        }}
                      >
                        {item.answer}
                      </ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

