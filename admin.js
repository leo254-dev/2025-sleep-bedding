
let orderList = [];
const url = "https://livejs-api.hexschool.io/api/livejs/v1/admin";
const ordersList = document.querySelector('.orderTableWrap tbody');
const deleteAllbtn = document.querySelector('.discardAllBtn');
const chartContent = document.querySelector('#chart');
let menuOpenBtn = document.querySelector('.menuToggle');
let linkBtn = document.querySelectorAll('.topBar-menu a');
let menu = document.querySelector('.topBar-menu');
const title = document.querySelector('.section-title');
const btnTitle = document.getElementById('toggle-button');
let isCategoryView = true; 
let chart = null;
const categoryLabel = '全類別營收比重';
const nameLabel = '全品項營收比重';
const getOrders = () => {
  axios.get(`${url}/${api_path}/orders`, acesstoken)
    .then((res)=>{
      orderList = res.data.orders;
      renderOrder(orderList);
      renderC3(orderList);
    })

    .catch((err)=>console.log(err))
}
const renderOrder = (orderData) => {
  let str = '';
  let orderItems = '';
  if (orderData.length === 0) {
    deleteAllbtn.style.display = 'none';
    str = `<td colspan="8" style="text-align:center">目前無訂單資料</td>`;
  }
  else{
    orderData.forEach((dataList) => {
        const timeStatus = new Date(dataList.createdAt * 1000);
        let year = timeStatus.getFullYear();
        let month = timeStatus.getMonth() + 1;
        let date = timeStatus.getDate();
        
        dataList.products.forEach((product) => {
          orderItems += `${product.title}*${product.quantity}<br>`
        })
        if (month < 10) {
          month = `0${month}`
        }
        if (date < 10) {
          date = `0${date}`
        }
        const orderTime = `${year}/${month}/${date}`;
        str += `
          <tr>
            <td>${dataList.id}</td>
            <td>
              <p>${dataList.user.name}</p>
              <p>${dataList.user.tel}</p>
            </td>
            <td>${dataList.user.address}</td>
            <td>${dataList.user.email}</td>
            <td>
              <p>${orderItems}</p>
            </td>
            <td>${orderTime}</td>
            <td class="orderStatus">
              <a href="#">${dataList.paid ? `<span style = "color: green" data-orderId="${dataList.id}">已處理 </span>` : `<span style = "color: red" data-orderId="${dataList.id}">未處理 </span>`}</a>
            </td>
            <td>
              <input type="button" class="delSingleOrder-Btn" value="刪除" data-orderId="${dataList.id}">
            </td>
          </tr>`
  
    })
  }
  ordersList.innerHTML = str;
}
const deleteOrder = (orderID) =>{
    Swal.fire({
    title: "確定刪除該筆訂單?",
    text: "該訂單資料將被刪除!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "確認"
  }).then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${url}/${api_path}/orders/${orderID}`, acesstoken)
          .then((res)=>{
            orderList = res.data.orders;
            Swal.fire({
            title: "刪除成功",
            text: "該筆訂單資料已被刪除",
            icon: "success"
          });
            renderOrder(orderList);
            combinationC3ata(orderList);
          })
          .catch((err)=>console.log(err))
      }
  })
}
const changeStatus = (orderID) => {
  let status = {};
  orderList.forEach((order) => {
    if (order.id === orderID) {
      status = order;
    }
  })
  axios.put(`${url}/${api_path}/orders`,
    {
      data: {
        id: orderID,
        paid: !status.paid
      }
    }, acesstoken)
    .then((response) => {
      orderList = response.data.orders;
      Swal.fire({
        position: "center",
        icon: "success",
        title: "訂單狀態已修改",
        showConfirmButton: false,
        timer: 1500
      });
      renderOrder(orderList);
    })
    .catch((err) => {
      console.log(err);
    })
}
const deleteAllOrder = ()=>{
   Swal.fire({
    title: "確定刪除?",
    text: "所有訂單資料將被刪除!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "確認"
  })
  .then((result) => {
      if (result.isConfirmed) {
        axios.delete(`${url}/${api_path}/orders`, acesstoken)
        .then((res)=>{
          data = res.data.orders;
          Swal.fire({
            title: "刪除成功",
            text: "所有訂單資料已被刪除",
            icon: "success"
          });
          renderOrder(data);
          combinationC3ata(data);
        })
        .catch((err)=>console.log(err))
      }
  })
}
deleteAllbtn.addEventListener('click',(e)=>{
  e.preventDefault();
  deleteAllOrder();
})
ordersList.addEventListener('click',(e)=>{
  e.preventDefault();
  let orderID = e.target.dataset.orderid;
  
  if(e.target.nodeName === 'INPUT'){
    deleteOrder(orderID);
  }
  else if(e.target.nodeName === 'SPAN'){
    changeStatus(orderID)
  }
  else{
    return;
  }
})

menuOpenBtn.addEventListener('click', menuToggle);

linkBtn.forEach((item) => {
    item.addEventListener('click', closeMenu);
})

function menuToggle() {
    if(menu.classList.contains('openMenu')) {
        menu.classList.remove('openMenu');
    }else {
        menu.classList.add('openMenu');
    }
}
function closeMenu() {
    menu.classList.remove('openMenu');
}
const combinationC3ata = (orderList) => {
const obj = {};

orderList.forEach((order) => {
  order.products.forEach((product) => {
    if (obj[product.category] === undefined) {
      obj[product.category] = product.price * product.quantity
    } else {
      obj[product.category] += product.price * product.quantity
    }
  })
})

  let data = Object.entries(obj);
    if (data.length === 0) {
      chartContent.innerHTML = `<span style="text-align: center;display: block;">暫無資料</span>`;
    } 
    else {
      go(data);
    }
}  
const renderC3 = (data) => {
    if (!isCategoryView) {
      combinationC3ata(data);
    } else {
      c3RenderRate(data);
    }
}
const go = (data) => {
    // 如果 chart 尚未初始化，則進行初始化
    if (!chart) {
        chart = c3.generate({
            bindto: '#chart',
            data: {
                type: "pie",
                columns: data,
            },
            color: {
                pattern: ["#301E5F", "#5434A7", "#9D7FEA", "#DACBFF"]
            },
        });
    } else {
        // 如果 chart 已經存在，則使用 load() 來更新資料
        chart.load({
            columns: data,
            type: "pie",
            unload: chart.data().map(d => d.id) // 現在 chart 是一個 c3 實例，chart.data() 才會是函式
        });
    }
}

const c3RenderRate = (getOrderList)=>{
  //資料蒐集
  let obj={};
  getOrderList.forEach((item)=>{
    item.products.forEach((productItem)=>{
      if(obj[productItem.title]===undefined){
        obj[productItem.title]=productItem.price*productItem.quantity;
      }
      else{
        obj[productItem.title]+=productItem.price*productItem.quantity
      }
    })
  })
  let newAry = Object.keys(obj);
  //組成C3格式資料
  let c3Data=[];
  newAry.forEach(function(item){
    let combination=[];
    combination.push(item);//組成array
    combination.push(obj[item]);
    c3Data.push(combination)
  })
  c3Data.sort(function(a,b){
    return b[1]-a[1];
  })
  if(c3Data.length>3){
    let otherTotal=0;
    c3Data.forEach(function(item,i){
      if(i>2){
        otherTotal+=c3Data[i][1]; 
      }
    })
    c3Data.splice(3,c3Data.length-1);
    c3Data.push(['其他',otherTotal]);
    go(c3Data);
  }
}
function toggleChart() {
  isCategoryView = !isCategoryView;
    // 更新按鈕文字
    const ButtonText = isCategoryView ? `${nameLabel}` : `${categoryLabel}`;
    btnTitle.textContent = ButtonText;
    // 重新渲染圖表 (會根據 isCategoryView 決定呼叫哪個資料處理函式)
    renderC3(orderList);
    title.textContent = ButtonText;
}
const init = () =>{
  btnTitle.addEventListener('click', toggleChart);
  title.textContent = nameLabel;
  btnTitle.textContent = categoryLabel;
  getOrders();
}
init();