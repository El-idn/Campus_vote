import { useThemeStore, resolveTheme } from '@/store/themeStore'

export function useChartTheme() {
  const theme = useThemeStore((s) => s.theme)
  const isDark = resolveTheme(theme) === 'dark'

  return {
    isDark,
    grid: isDark ? 'hsl(220 13% 20%)' : 'hsl(220 13% 91%)',
    axis: isDark ? 'hsl(220 9% 65%)' : 'hsl(220 9% 46%)',
    tooltip: {
      backgroundColor: isDark ? 'hsl(220 13% 12%)' : 'hsl(0 0% 100%)',
      border: `1px solid ${isDark ? 'hsl(220 13% 20%)' : 'hsl(220 13% 91%)'}`,
      borderRadius: '8px',
      color: isDark ? 'hsl(0 0% 98%)' : 'hsl(220 13% 18%)',
    },
    abstained: isDark ? 'hsl(220 13% 25%)' : '#e5e7eb',
  }
}
