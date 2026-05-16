window.onload=function(){
	var oUl = document.getElementsByTagName('ul')[0];
	var oLi = oUl.getElementsByClassName('q');	
	for(let a=0;a<=oLi.length;a++){
		oLi[a].onmouseover=function(){
			oLi[a].removeClass("q").addClass('selected').show();
		}
	}
}