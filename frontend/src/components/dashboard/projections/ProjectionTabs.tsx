import React from 'react';
import * as Tabs from '@radix-ui/react-tabs';

interface ProjectionTabsProps {
  label: string;
  value: string;
  onValueChange: (value: string) => void;
  tabs: { value: string; label: string; content: React.ReactNode; keepMounted?: boolean }[];
}

export const ProjectionTabs: React.FC<ProjectionTabsProps> = ({ label, value, onValueChange, tabs }) => (
  <Tabs.Root value={value} onValueChange={onValueChange} className="min-w-0">
    <Tabs.List aria-label={label} className="section-tabs">
      {tabs.map(tab => (
        <Tabs.Trigger
          key={tab.value}
          value={tab.value}
        >
          {tab.label}
        </Tabs.Trigger>
      ))}
    </Tabs.List>
    {tabs.map(tab => (
      <Tabs.Content key={tab.value} value={tab.value} forceMount={tab.keepMounted ? true : undefined} hidden={value !== tab.value} className="mt-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded">
        {tab.content}
      </Tabs.Content>
    ))}
  </Tabs.Root>
);
