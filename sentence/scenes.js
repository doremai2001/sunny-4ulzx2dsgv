/* Pictures. A new story has one sheet with its five pictures (s/<id>.webp); the first ones have two poses per sentence. */
{
const wrap=(c,i)=>`<span class="scene ${c}" aria-hidden="true">${i}</span>`;
window.scene=(k,cls='',still)=>{const m=/^(\w+)_(\d)$/.exec(k);return m?wrap(cls,`<b class="sh" style="background-image:url(s/${m[1]}.webp);background-position:0 ${m[2]*25}%"></b>`):wrap(cls,`<img src="s/${k}_0.webp" alt="" draggable="false">${still?'':`<img class="b" src="s/${k}_1.webp" alt="" draggable="false">`}`)};
}
