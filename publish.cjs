const {execFileSync}=require('node:child_process')
const git=(args,input)=>execFileSync('git',args,{input,encoding:'utf8'}).trim()
if(git(['status','--porcelain'])||git(['branch','--show-current'])!=='main')throw Error('Commit on main first')
const sha=git(['rev-parse','HEAD'])
if(!git(['ls-remote','origin','refs/heads/main']).startsWith(sha))throw Error('Sync main first')
const list=['index.html','game.js','reserve-life.js','menu-art.js','menus.js','aquatic.js','world.js','transfer.js','expedition.js','coast.js','reserve.js','terrain-pack.js','materials.js','foliage.js','three.js','fish.js','THREE-LICENSE.txt','manifest.webmanifest','icon-192.png','icon-512.png','apple-touch-icon.png']
const entries=list.map(name=>git(['ls-tree','HEAD',name]))
function add(name,content){
 const hash=git(['hash-object','-w','--stdin'],content)
 entries.push('100644 blob '+hash+'\t'+name)
}
add('.nojekyll','')
add('sw.js',git(['show','HEAD:sw.js']).replace('BUILD_VERSION',sha))
const tree=git(['mktree'],entries.join('\n')+'\n')
const parent=git(['ls-remote','origin','refs/heads/gh-pages']).split(/\s/)[0]
if(parent)git(['fetch','origin','gh-pages'])
const commit=git(['-c','user.name=Fish Hunt Local','-c','user.email=fish-hunt@localhost','commit-tree',tree,...(parent?['-p',parent]:[]),'-m','Publish Fish Hunt '+sha])
git(['push','origin',commit+':refs/heads/gh-pages'])
console.log('Published',sha)
