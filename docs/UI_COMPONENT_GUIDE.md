# Admin Dashboard - UI Component Guide

## 🎨 Component Reference

This guide shows all the enhanced UI components and their usage patterns.

---

## 1. Hero Headers

### Usage
All main pages now have gradient hero headers with emojis for visual interest.

### Pattern
```tsx
<div className="bg-gradient-to-r from-[color1] to-[color2] rounded-2xl p-8 text-white shadow-xl">
  <div className="flex items-center justify-between">
    <div>
      <h1 className="text-4xl font-bold mb-2">[Emoji] [Title]</h1>
      <p className="text-[color]-100 text-lg">[Description]</p>
    </div>
    {/* Optional action button */}
  </div>
</div>
```

### Examples
- **Dashboard**: Indigo → Purple, "Welcome Back! 👋"
- **Modules**: Purple → Indigo, "📚 Learning Modules"
- **Users**: Blue → Cyan, "👥 User Management"

---

## 2. Stat Cards

### Enhanced Features
- Gradient icon backgrounds
- Trend indicators (arrows + percentages)
- Hover shadow effects
- Color-coded by category

### Pattern
```tsx
<Card className="hover:shadow-lg transition-shadow duration-200">
  <div className="flex items-center justify-between">
    <div className="flex-1">
      <div className="flex items-center gap-2">
        <p className="text-sm font-medium text-gray-600">{title}</p>
        {trend && (
          <span className="flex items-center text-xs">
            {trendIcon}
            {trendValue}
          </span>
        )}
      </div>
      <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
      <p className="text-sm text-gray-500 mt-1">{subtitle}</p>
    </div>
    <div className="p-4 rounded-2xl bg-gradient-to-br from-[color1] to-[color2] shadow-lg">
      <Icon className="h-7 w-7 text-white" />
    </div>
  </div>
</Card>
```

### Color Coding
- **Revenue**: Green → Emerald (`from-green-500 to-emerald-600`)
- **Users**: Blue → Cyan (`from-blue-500 to-cyan-600`)
- **Content**: Purple → Pink (`from-purple-500 to-pink-600`)
- **Activity**: Indigo → Purple (`from-indigo-500 to-purple-600`)

---

## 3. Metric Sections

### Features
- Left border color indicators
- Interactive row hover
- Color-coded values
- Enhanced spacing

### Pattern
```tsx
<Card title="[Emoji] [Title]" className="border-l-4 border-[color]-500">
  <div className="space-y-4">
    <div className="flex justify-between items-center p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
      <span className="text-gray-700 font-medium">{label}</span>
      <span className="font-bold text-[color]-600 text-lg">{value}</span>
    </div>
  </div>
</Card>
```

### Categories
- **Revenue Metrics**: Green border, "💰"
- **User Engagement**: Blue border, "📊"
- **Popular Modules**: Yellow border, "🏆"
- **Quick Actions**: Indigo border, "⚡"

---

## 4. Module Cards

### Enhanced Features
- Color-coded info boxes
- Enhanced badges
- Animated action buttons
- Hover border color

### Info Boxes Pattern
```tsx
<div className="grid grid-cols-2 gap-3">
  <div className="p-2 bg-indigo-50 rounded-lg">
    <span className="text-xs text-indigo-600 font-medium block">Track</span>
    <span className="text-sm font-semibold text-gray-900">{value}</span>
  </div>
  {/* Repeat for Order, XP, Difficulty */}
</div>
```

### Color Assignments
- **Track**: Indigo (`bg-indigo-50`, `text-indigo-600`)
- **Order**: Purple (`bg-purple-50`, `text-purple-600`)
- **XP Points**: Blue (`bg-blue-50`, `text-blue-600`)
- **Difficulty**: Pink (`bg-pink-50`, `text-pink-600`)

---

## 5. Enhanced Tables

### Features
- Gradient header
- Alternating row colors
- Hover row highlighting
- Circular badges for counts
- Better spacing

### Pattern
```tsx
<Card className="overflow-hidden">
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead>
        <tr className="bg-gradient-to-r from-gray-50 to-gray-100 border-b-2 border-indigo-200">
          <th className="text-left py-4 px-6 font-bold text-gray-900">{header}</th>
        </tr>
      </thead>
      <tbody>
        <tr className={`border-b border-gray-100 hover:bg-indigo-50 transition-colors ${
          index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'
        }`}>
          <td className="py-4 px-6">{content}</td>
        </tr>
      </tbody>
    </table>
  </div>
</Card>
```

---

## 6. Navigation Links (Sidebar)

### Features
- Gradient active state
- Hover translate effect
- Icon animation
- Smooth transitions

### Pattern
```tsx
<Link
  to={path}
  className={`
    flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group
    ${isActive 
      ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white shadow-md' 
      : 'text-gray-700 hover:bg-gray-100 hover:translate-x-1'
    }
  `}
>
  <span className={isActive ? '' : 'group-hover:scale-110 transition-transform'}>
    {icon}
  </span>
  <span className="font-medium">{name}</span>
</Link>
```

---

## 7. Quick Action Cards

### Features
- Gradient backgrounds
- Icon animations on hover
- Group hover effects
- Clear descriptions

### Pattern
```tsx
<Link to={path} className="group">
  <div className="p-6 bg-gradient-to-br from-[color1]-50 to-[color2]-50 rounded-xl hover:shadow-lg transition-all duration-200 border-2 border-[color]-100 hover:border-[color]-300">
    <div className="flex items-center gap-3 mb-2">
      <div className="p-2 bg-[color]-600 rounded-lg group-hover:scale-110 transition-transform">
        <Icon className="h-5 w-5 text-white" />
      </div>
      <span className="font-semibold text-gray-900">{title}</span>
    </div>
    <p className="text-sm text-gray-600">{description}</p>
  </div>
</Link>
```

---

## 8. Badges

### Enhanced Variants
All badges now have better styling and optional checkmarks.

### Usage
```tsx
{module.published ? (
  <Badge variant="success">✓ Published</Badge>
) : (
  <Badge variant="warning">Draft</Badge>
)}
```

### Variants
- **Success**: Green background (Published, Active)
- **Warning**: Yellow background (Draft, Trial)
- **Danger**: Red background (Cancelled, Error)
- **Info**: Blue background (Information)

---

## 9. Popular Modules Ranking

### Features
- Medal-style top 3 (Gold, Silver, Bronze)
- Enhanced card styling
- Visual metrics
- Hover effects

### Pattern
```tsx
<div className="flex items-center justify-between p-4 bg-gradient-to-r from-gray-50 to-white rounded-xl hover:shadow-md transition-all duration-200 border border-gray-100">
  <div className="flex items-center gap-4">
    <span className={`flex items-center justify-center w-10 h-10 rounded-full font-bold text-sm shadow-md ${
      index === 0 ? 'bg-gradient-to-br from-yellow-400 to-yellow-600 text-white' :
      index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
      index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
      'bg-indigo-100 text-indigo-600'
    }`}>
      {index + 1}
    </span>
    <div>
      <span className="font-semibold text-gray-900 block">{title}</span>
      <span className="text-xs text-gray-500">
        <Eye className="h-3 w-3 inline mr-1" />
        {completions} completions
      </span>
    </div>
  </div>
  <div className="text-right">
    <span className="text-2xl font-bold text-indigo-600">{completions}</span>
    <span className="text-xs text-gray-500 block">views</span>
  </div>
</div>
```

---

## 10. Summary Stat Cards (Users Page)

### Features
- Gradient icon badges
- Left border indicators
- Centered layout
- Bold typography

### Pattern
```tsx
<Card className="border-l-4 border-[color]-500">
  <div className="text-center">
    <div className="w-12 h-12 bg-gradient-to-br from-[color1]-500 to-[color2]-600 rounded-xl flex items-center justify-center mx-auto mb-3 shadow-lg">
      <Icon className="h-6 w-6 text-white" />
    </div>
    <p className="text-3xl font-bold text-[color]-600">{value}</p>
    <p className="text-sm text-gray-600 font-medium">{label}</p>
  </div>
</Card>
```

---

## 🎨 Common Patterns

### Shadow System
```css
Default:     shadow-sm
Hover:       hover:shadow-md
Emphasis:    shadow-lg
Hero:        shadow-xl
```

### Rounded Corners
```css
Small:       rounded-lg   (8px)
Default:     rounded-xl   (12px)
Large:       rounded-2xl  (16px)
Circle:      rounded-full
```

### Transitions
```css
All:         transition-all duration-200
Colors:      transition-colors duration-200
Shadow:      transition-shadow duration-200
Transform:   transition-transform duration-200
```

### Hover Effects
```css
Shadow:      hover:shadow-md
Scale:       hover:scale-110
Translate:   hover:translate-x-1
Background:  hover:bg-[color]-50
Border:      hover:border-[color]-300
```

---

## 🔧 Customization Tips

### Changing Colors
1. Find the gradient class (`bg-gradient-to-r from-X to-Y`)
2. Replace with your preferred Tailwind colors
3. Update matching text/border colors

### Adding New Stat Cards
1. Use the StatCard pattern from Dashboard
2. Choose appropriate gradient colors
3. Add trend indicator if needed
4. Pick relevant icon from Lucide React

### Creating New Pages
1. Start with gradient hero header
2. Use Card components for sections
3. Add left border for categories
4. Include hover effects
5. Maintain consistent spacing

---

## 📚 Resources

### Icon Library
- **Lucide React**: https://lucide.dev/
- All icons are imported from `lucide-react`

### Color Reference
- **Tailwind CSS**: https://tailwindcss.com/docs/customizing-colors
- Use numeric scale: 50 (lightest) to 900 (darkest)

### Component Props
- Card: `title`, `subtitle`, `className`, `actions`
- Badge: `variant` (success, warning, danger, info)
- Button: `variant`, `size`, `className`

---

**Last Updated**: November 5, 2025
**Version**: 1.0
**Status**: Production Ready ✨

