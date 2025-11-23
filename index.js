document.addEventListener('DOMContentLoaded', function () {
  const ele = document.querySelector('.recommendation-wall');
  ele.style.cursor = 'grab';
  let pos = { top: 0, left: 0, x: 0, y: 0 };
  const mouseDownHandler = function (e) {
    ele.style.cursor = 'grabbing';
    ele.style.userSelect = 'none';

    pos = {
      left: ele.scrollLeft,
      top: ele.scrollTop,
      // Get the current mouse position
      x: e.clientX,
      y: e.clientY,
    };

    document.addEventListener('mousemove', mouseMoveHandler);
    document.addEventListener('mouseup', mouseUpHandler);
  };
  const mouseMoveHandler = function (e) {
    // How far the mouse has been moved
    const dx = e.clientX - pos.x;
    const dy = e.clientY - pos.y;

    // Scroll the element
    ele.scrollTop = pos.top - dy;
    ele.scrollLeft = pos.left - dx;
  };
  const mouseUpHandler = function () {
    ele.style.cursor = 'grab';
    ele.style.removeProperty('user-select');

    document.removeEventListener('mousemove', mouseMoveHandler);
    document.removeEventListener('mouseup', mouseUpHandler);
  };
  // Attach the handler
  ele.addEventListener('mousedown', mouseDownHandler);
});

// menu 切換
let menuOpenBtn = document.querySelector('.menuToggle');
let linkBtn = document.querySelectorAll('.topBar-menu a');
let menu = document.querySelector('.topBar-menu');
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
const url = "https://livejs-api.hexschool.io/api/livejs/v1/customer";
const productWrap = document.querySelector('.productWrap');
const tablebody = document.querySelector('.shoppingCart-table tbody');
const totalPrice = document.querySelector('.total');
const deleteBtn = document.querySelector(".discardAllBtn");
const productSelect = document.querySelector(".productSelect");
const formData = document.querySelector(".orderInfo-form")
const messages = document.querySelectorAll('[data-message]');
const inputs = document.querySelectorAll("input[type=text], input[type=tel], input[type=email]");


let data = [];
let carts = [];
let total = 0;
let filterdata = [];
const getData = () => {
  axios.get(`${url}/${api_path}/products`)
  .then((res)=>{
    data = res.data.products;
    renderData(data);
  })

  .catch((err)=>console.log(err))
  
}

const renderData = (data) => {
  let datalist = ''
  data.forEach((renderDatalist)=>{
    datalist+= `<li class="productCard">
                <h4 class="productType">${renderDatalist.category}</h4>
                <img src="${renderDatalist.images}" alt="">
                <a href="#" class="addCardBtn" data-id="${renderDatalist.id}">加入購物車</a>
                <h3>${renderDatalist.title}</h3>
                <del class="originPrice">NT$${renderDatalist.origin_price}</del>
                <p class="nowPrice">NT$${renderDatalist.price}</p>
            </li>`
  })
  productWrap.innerHTML = datalist;
  
}
const getCartList = () =>{
  axios.get(`${url}/${api_path}/carts`)
  .then((res)=>{
    carts = res.data.carts;
    total = res.data.finalTotal;
    renderCartsData(carts)
  })
  .catch((err)=>console.log(err))
}

const renderCartsData = (data) => {
  let cartslist = '';
  if(cartslist.length === 0){
    str = '<tr><td colspan="8" style="text-align:center">目前購物列表內無商品</td></tr>';
    deleteBtn.style.visibility = 'hidden';
  }
  else{
    data.forEach((cartsitems)=>{
      cartslist+= `
                  <tr>
                      <td>
                          <div class="cardItem-title">
                              <img src="${cartsitems.product.images}" alt="">
                              <p>${cartsitems.product.title}</p>
                          </div>
                      </td>
                      <td>NT$${cartsitems.product.price}</td>
                      <td>${cartsitems.quantity}</td>
                      <td>NT$${cartsitems.product.price * cartsitems.quantity}</td>
                      <td class="discardBtn">
                          <a href="#" class="material-icons deletebtn" data-cartid="${cartsitems.id}">
                              clear
                          </a>
                      </td>
                  </tr>
                  <tr>
                      <td></td>
                      <td></td>                </tr>`
    })
  deleteBtn.style.visibility = 'visible';
  totalPrice.textContent = `NT$${total}`;
  tablebody.innerHTML = cartslist;
  }
  
}
const filterList = (e) =>{
  if(e.target.value === '全部'){
    filterdata = data;
  }
  else{
    filterdata = data.filter((selectCatogey)=>e.target.value === selectCatogey.category)
  }
  renderData(filterdata)
}

productSelect.addEventListener('change',filterList)
const deleteAllcart = (e)=>{
  e.preventDefault();
  axios.delete(`${url}/${api_path}/carts`)
  .then((res)=>{
    total = res.data.finalTotal;
    carts = res.data.carts;
    getCartList();
  })
  .catch((err)=>console.log(err))
}
deleteBtn.addEventListener('click',deleteAllcart)

const addProduct = (e)=>{
  e.preventDefault();
  const id = e.target.dataset.id;
  let num = 1;
  const className = e.target.className;
  if(className==='addCardBtn'){
      carts.forEach((cartsItem)=>{
    if(cartsItem.product.id === id){
      num = cartsItem.quantity+=1;
    }
  })
    axios.post(`${url}/${api_path}/carts`,{
    data: {
      productId: id,
      quantity: num
    }
  })
  .then((res)=>{
    total = res.data.finalTotal;
    carts = res.data.carts;
    Swal.fire({
      position: "center",
      icon: "success",
      title: "該商品已經被加入購物車列表內",
      showConfirmButton: false,
      timer: 1500
    });
    renderCartsData(carts);
  })
  .catch((err)=>console.log(err))
  }
  else{
    return;
  }

}
const deleteProduct = (e)=>{
  e.preventDefault();
  const id = e.target.dataset.cartid;
  const nodeName = e.target.nodeName;
  if(nodeName ==='A'){
      axios.delete(`${url}/${api_path}/carts/${id}`)
    .then((res)=>{
      total = res.data.finalTotal;
      carts = res.data.carts;
      Swal.fire({
        position: "center",
        icon: "success",
        title: "該商品已經被刪除",
        showConfirmButton: false,
        timer: 1500
      });
      renderCartsData(carts);
    })
    .catch((err)=>console.log(err))
    }
  else{
    return;
  }
}
productWrap.addEventListener('click',addProduct)
tablebody.addEventListener('click',deleteProduct)
//驗證表單規則
const constraints = {
  姓名: {
    presence: {
      message: "必填欄位"
    },
  },
  電話: {
    presence: {
      message: "必填欄位"
    },
    format: {
      pattern: /^09\d{8}$/,
      message: "需以09開頭，共10碼"
    },
    length: {
      minimum: 8,
      message: "號碼需超過8碼"
    }
  },
  Email: {
    presence: {
      message: "是必填欄位"
    },
    email: {
      message: "格式有誤"
    }
  },
  寄送地址: {
    presence: {
      message: "是必填欄位"
    }
  },
  交易方式: {
    presence: {
      message: "是必填欄位"
    },
  }

}

const showErrors = (errors) => {
  messages.forEach((msg) => {
    msg.textContent = "";
    msg.textContent = errors[msg.dataset.message];
  });
}


inputs.forEach((item) => {
  item.addEventListener("change", () => {
    validateField(item);
  });
})
const validateField = (item) => {
  let errors = validate(formData, constraints);
  let targetMsg = document.querySelector(`[data-message=${item.name}]`);
  if (errors) {
    targetMsg.textContent = errors[item.name];
  } else {
    targetMsg.textContent = "";
  }
}
const verification = (e) => {
  e.preventDefault();
  let errors = validate(formData, constraints);
  if (errors) {
    showErrors(errors);
  } else {
    sendOrders(e);
  }
}
formData.addEventListener("submit", verification)
const sendOrders = (e) => {
    if (carts.length === 0) {
    Swal.fire({
      position: "center",
      icon: "error",
      title: "購物車內目前無選購商品",
      showConfirmButton: false,
      timer: 1500
    });
    return;
  }
  let orderData = {
    data: {
      user: {
        name: e.target[0].value.trim(),
        tel: e.target[1].value.trim(),
        email: e.target[2].value.trim(),
        address: e.target[3].value.trim(),
        payment: e.target[4].value.trim()
      }
    }
  }
  // console.log(orderData);
  
  axios.post(`${url}/${api_path}/orders`, orderData)
    .then(() => {
      getCartList();
      Swal.fire({
          position: "center",
          icon: "success",
          title: "訂單已送出",
          showConfirmButton: false,
          timer: 1500
        });
    })
    .catch(function (err) {
      console.log(err);
    })
  formData.reset();
}

getData();
getCartList();
