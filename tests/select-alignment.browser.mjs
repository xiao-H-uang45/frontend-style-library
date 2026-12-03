// Run with a real CUA browser tab, not jsdom: geometry is the regression contract.
export async function measureSelectAlignment(tab,selector='dialog[open] .sf-select') {
  return tab.playwright.locator(selector).evaluate(select=>{
    const wrapper=select.parentElement,arrow=wrapper.querySelector('.sf-select-chevron')
    const rect=element=>{const r=element.getBoundingClientRect();return{top:r.top,height:r.height,center:r.top+r.height/2}}
    const control=rect(select),box=rect(wrapper),icon=rect(arrow)
    return {select:control,wrapper:box,arrow:icon,delta:icon.center-control.center,wrapperHeightDelta:box.height-control.height}
  })
}
export async function assertSelectAlignment(tab,selector) {
  const result=await measureSelectAlignment(tab,selector)
  if(result.select.height<=0 || Math.abs(result.delta)>0.5 || Math.abs(result.wrapperHeightDelta)>0.5) throw new Error(`Select alignment regression: ${JSON.stringify(result)}`)
  return result
}
