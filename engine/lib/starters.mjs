// Starter files written by `nori new`. Tiny on purpose: they are meant to be edited, not kept.
export const STARTERS = {
  hero: `<nori name="Brand" ink="#15130f" paper="#ece9e2" accent="#ff5a1f" display="Instrument Sans" text="Inter" canvas="1440x900">
  <mark><svg viewBox="0 0 64 64"><path d="M32 6 58 32 32 58 6 32Z"/></svg></mark>
  <page art="dunes" tone="#1a0f0a #6b3a22 #d9803f #f3d9b0">
    <nav pad="3u 5u"><logo/><a>Work</a><a>About</a><button kind="accent">Talk to us</button></nav>
    <h1 at="bottom left 5u" size="8xl" w="70%">Say one thing, and say it large.</h1>
  </page>
</nori>
`,
  board: `<nori name="Brand" ink="#15130f" paper="#e8e6e0" accent="#d4ff3a" display="Instrument Sans" text="Inter" canvas="1600x1100">
  <mark module="8"><svg viewBox="0 0 64 64"><path d="M32 4 38 26 60 32 38 38 32 60 26 38 4 32 26 26Z"/></svg></mark>
  <board areas="a a b c / a a d d" cols="1fr 1fr .8fr .8fr">
    <panel area="a" art="drape" bg="ink" align="between"><logo/><h2 size="6xl">One accent. One mark. Many uses.</h2></panel>
    <panel area="b" bg="ink" align="center"><logo show="mark" size="64"/></panel>
    <panel area="c" bg="accent" align="between"><swatches/></panel>
    <panel area="d" bg="paper" align="between"><specimen/></panel>
  </board>
</nori>
`,
  app: `<nori name="Brand" ink="#17181b" paper="#f1f1ef" accent="#2f6bff" display="Inter" text="Inter" canvas="1440x900">
  <page art="clouds" tone="#0b1b4d #2f6bff #9bbcff #ffffff" pad="5u">
    <frame kind="desktop" pad="0">
      <row h="100%"><rail><icon name="lucide:inbox" class="on"/><icon name="lucide:calendar"/></rail>
      <sidebar><item icon="lucide:inbox" title="Inbox" meta="12" active/><item icon="lucide:send" title="Sent"/></sidebar>
      <col pad="3u" gap="2u"><h2 size="3xl">Inbox</h2><item title="Weekly review" sub="Notes from today" meta="09:41"/></col></row>
    </frame>
  </page>
</nori>
`,
  logo: `<nori name="Brand" ink="#15130f" paper="#ece9e2" accent="#ff5a1f" display="Instrument Sans" canvas="1600x1100">
  <mark module="8"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="26"/><path d="M32 14v36" stroke="var(--paper)" stroke-width="6" fill="none"/></svg></mark>
  <board areas="grid space / grid min / mono on" cols="1.3fr 1fr" rows="1fr .55fr .5fr">
    <panel area="grid" bg="paper"><logo show="grid"/></panel>
    <panel area="space" bg="paper"><logo show="space"/></panel>
    <panel area="min" bg="paper"><logo show="min"/></panel>
    <panel area="mono" pad="0"><logo show="mono"/></panel>
    <panel area="on" pad="0"><logo show="on"/></panel>
  </board>
</nori>
`,
  variants: `<nori name="Brand" ink="#15130f" paper="#ece9e2" accent="#ff5a1f" display="Instrument Sans" text="Inter" canvas="1440x900">
  <mark><svg viewBox="0 0 64 64"><path d="M32 6 58 32 32 58 6 32Z"/></svg></mark>
  <variant name="Dunes"><page art="dunes"><nav pad="3u 5u"><logo/></nav><h1 at="bottom left 5u" size="8xl" w="70%">Variant A</h1></page></variant>
  <variant name="Ribbons" ink="#000000" paper="#050507"><page art="ribbons" tone="#050507 #1c2a6b #7a8cff #fff4e0"><nav pad="3u 5u"><logo/></nav><h1 at="bottom left 5u" size="8xl" w="70%">Variant B</h1></page></variant>
</nori>
`,
};
