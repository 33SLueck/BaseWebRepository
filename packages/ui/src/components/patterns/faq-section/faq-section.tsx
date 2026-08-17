'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FaqSectionProps } from './faq-section.types';
import {
  getFaqSectionAnswerClasses,
  getFaqSectionButtonClasses,
  getFaqSectionClasses,
  getFaqSectionDescriptionClasses,
  getFaqSectionEyebrowClasses,
  getFaqSectionHeaderClasses,
  getFaqSectionIconClasses,
  getFaqSectionInnerClasses,
  getFaqSectionItemClasses,
  getFaqSectionListClasses,
  getFaqSectionQuestionClasses,
  getFaqSectionTitleClasses,
} from './faq-section.styles';

export const FaqSection = ({
  eyebrow,
  title,
  description,
  items,
  defaultOpenIndex = 0,
  className,
}: FaqSectionProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(defaultOpenIndex ?? null);

  return (
    <section className={getFaqSectionClasses(className)}>
      <div className={getFaqSectionInnerClasses()}>
        <div className={getFaqSectionHeaderClasses()}>
          {eyebrow ? <p className={getFaqSectionEyebrowClasses()}>{eyebrow}</p> : null}
          <h2 className={getFaqSectionTitleClasses()}>{title}</h2>
          {description ? <p className={getFaqSectionDescriptionClasses()}>{description}</p> : null}
        </div>

        <div className={getFaqSectionListClasses()}>
          {items.map((item, index) => {
            const isOpen = openIndex === index;

            return (
              <div key={item.question} className={getFaqSectionItemClasses()}>
                <button
                  type="button"
                  className={getFaqSectionButtonClasses()}
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  aria-expanded={isOpen}
                >
                  <span className={getFaqSectionQuestionClasses()}>{item.question}</span>
                  <ChevronDown
                    className={getFaqSectionIconClasses()}
                    style={{
                      transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  />
                </button>

                {isOpen ? <div className={getFaqSectionAnswerClasses()}>{item.answer}</div> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
