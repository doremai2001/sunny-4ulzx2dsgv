/* Pictures: every sentence has two Blender renders, s/<key>_0.webp and a second pose s/<key>_1.webp that plays once the sentence is right. */
{
window.scene=(k,cls='',still)=>`<span class="scene ${cls}" aria-hidden="true"><img src="s/${k}_0.webp" alt="" draggable="false">${still?'':`<img class="b" src="s/${k}_1.webp" alt="" draggable="false">`}</span>`;
}
