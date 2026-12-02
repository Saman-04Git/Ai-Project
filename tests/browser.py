from playwright.sync_api import sync_playwright
from pathlib import Path
import re
html=Path("index.html").read_text()
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:"<style>"+Path(m[1]).read_text()+"</style>",html)
html=re.sub(r'<script src="([^"]+)"></script>',lambda m:"<script>"+Path(m[1]).read_text()+"</script>",html)
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox']); page=b.new_page(viewport={'width':1366,'height':768}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.set_content(html);page.wait_for_timeout(1200);page.screenshot(path='/mnt/data/routeopt_home.png');page.click('#startAdventure');page.click('[data-screen=worldScreen]');page.click('#enterWorld');page.wait_for_timeout(400);page.screenshot(path='/mnt/data/routeopt_arena.png');
 print('initial errors',errors)
 for i in range(7):
  page.evaluate(f'world={i}; hero={i}; document.body.dataset.world=worlds[world][0]; renderGraph();');page.screenshot(path=f'/mnt/data/routeopt_world_{i}.png');page.evaluate('runUCSExecution(); seek(executionSnapshots.length-1); elements.speedRange.value=100;');page.wait_for_selector('#victory:not(.hidden)',timeout=7000);assert page.locator('#victory strong').inner_text()=='Cost 5';print('world',i,'passed');page.click('#dismissVictory');page.evaluate('loadScenario(0)');
 for i,cost in enumerate([5,5,None,2,None,23]):
  result=page.evaluate(f'loadScenario({i}); runUCS(graph, elements.sourceSelect.value, elements.destinationSelect.value)');assert result['cost']==cost,(i,result);print('scenario',i+1,'passed')
 page.evaluate('loadScenario(0)');node=page.locator('[data-node=A]');box=node.bounding_box();x=box['x']+box['width']/2;y=box['y']+box['height']/3;before=page.evaluate('graph.positions.get("A").x');page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+35,y+10,steps=10);page.mouse.up();after=page.evaluate('graph.positions.get("A").x');print('drag',before,after);assert before!=after;assert not errors,errors;b.close()
