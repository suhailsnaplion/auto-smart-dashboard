# designer — Component Contracts & Templates

## Component Contract

Every component in the design system **must** define the following prop interface:

```typescript
interface ComponentProps {
  variant: 'primary' | 'secondary' | 'tertiary' | 'ghost' | 'danger';
  size: 'sm' | 'md' | 'lg';
  state: 'default' | 'hover' | 'active' | 'focus' | 'disabled';
  disabled?: boolean;
  loading?: boolean;
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
}
```

Not all props apply to every component — but the agent must explicitly declare which are supported and which are intentionally excluded (with rationale).

---

## Base Component Library

The following components are created during system initialization:

| Component | Variants | Sizes | States | Icons |
|-----------|----------|-------|--------|-------|
| **Button** | primary, secondary, tertiary, ghost, danger | sm, md, lg | default, hover, active, focus, disabled, loading | left, right |
| **Input** | default, error, success | sm, md, lg | default, focus, disabled, filled | left, right |
| **Card** | elevated, outlined, filled | sm, md, lg | default, hover, selected | — |
| **Badge** | primary, secondary, success, warning, danger | sm, md | — | left |
| **Modal** | default, fullscreen | sm, md, lg | open, closing | — |
| **Navbar** | default, transparent, sticky | — | default, scrolled | — |

---

## Component File Structure

Each component lives under `/design-system/components/{ComponentName}/`:

```
/design-system/components/Button/
├── Button.tsx          # React component
├── Button.stories.tsx  # Storybook stories
├── Button.test.tsx     # Unit tests
├── Button.types.ts     # TypeScript interfaces
└── index.ts            # Barrel export
```

---

## React Component Template

```tsx
import React from 'react';
import { cn } from '@/utils/cn';
import type { ButtonProps } from './Button.types';

const variantStyles = {
  primary: 'bg-primary text-white hover:bg-primary-hover',
  secondary: 'bg-surface text-primary border border-primary hover:bg-primary/10',
  tertiary: 'text-primary hover:bg-primary/5',
  ghost: 'text-text-secondary hover:bg-surface',
  danger: 'bg-danger text-white hover:bg-danger-hover',
};

const sizeStyles = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-4 py-2 text-base',
  lg: 'px-6 py-3 text-lg',
};

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  iconLeft,
  iconRight,
  children,
  className,
  ...props
}) => {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-md font-medium transition-colors',
        'focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
        variantStyles[variant],
        sizeStyles[size],
        disabled && 'opacity-50 cursor-not-allowed',
        loading && 'cursor-wait',
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="mr-2 animate-spin">⟳</span>}
      {!loading && iconLeft && <span className="mr-2">{iconLeft}</span>}
      {children}
      {iconRight && <span className="ml-2">{iconRight}</span>}
    </button>
  );
};
```

---

## Storybook Story Template

```tsx
import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

const meta: Meta<typeof Button> = {
  title: 'DS/Components/Button',
  component: Button,
  argTypes: {
    variant: {
      control: 'select',
      options: ['primary', 'secondary', 'tertiary', 'ghost', 'danger'],
    },
    size: { control: 'select', options: ['sm', 'md', 'lg'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean' },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = { args: { variant: 'primary', children: 'Button' } };
export const Secondary: Story = { args: { variant: 'secondary', children: 'Button' } };
export const Small: Story = { args: { size: 'sm', children: 'Small' } };
export const Large: Story = { args: { size: 'lg', children: 'Large' } };
export const Disabled: Story = { args: { disabled: true, children: 'Disabled' } };
export const Loading: Story = { args: { loading: true, children: 'Loading' } };
```

---

## Figma Component Mapping

Each React component must have a corresponding Figma component set:

| React Prop | Figma Property | Figma Type |
|------------|----------------|------------|
| `variant` | Variant | Component Property (Variant) |
| `size` | Size | Component Property (Variant) |
| `state` | State | Component Property (Variant) |
| `disabled` | State=Disabled | Variant value |
| `loading` | State=Loading | Variant value |
| `iconLeft` | Show Left Icon | Boolean Property |
| `iconRight` | Show Right Icon | Boolean Property |

---

## Atomic Design Classification

| Level | Definition | Examples |
|-------|-----------|----------|
| **Atoms** | Smallest UI elements | Button, Input, Badge, Icon, Label |
| **Molecules** | Simple groups of atoms | Search bar (Input + Button), Form field (Label + Input) |
| **Organisms** | Complex UI sections | Navbar, Card with actions, Modal with form |
| **Templates** | Page-level layouts | Dashboard layout, Settings page layout |
| **Pages** | Templates with real content | Homepage, User profile |
