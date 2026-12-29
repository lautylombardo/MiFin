/** Shows in gray the value of a field that still has its initial value. */
export const getValueSx = (isChanged: boolean) => ({
  '& .MuiInputBase-input': { color: isChanged ? 'text.primary' : 'text.secondary' },
})
