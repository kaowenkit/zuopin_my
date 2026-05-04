$(document).ready(function () {
    // 初始化變數
    const $slides = $('.carousel-slides');
    const $slideItems = $('.carousel-slide');
    const slideCount = $slideItems.length;
    let currentIndex = 0;
    let autoSlideInterval;
    let isHovering = false;

    // 創建圓點導航
    function createDots() {
        const $dotsContainer = $('.carousel-dots');
        $slideItems.each(function (index) {
            $dotsContainer.append('<div class="carousel-dot" data-index="' + index + '"></div>');
        });
        $('.carousel-dot').first().addClass('active');
    }

    // 更新圓點狀態
    function updateDots(index) {
        $('.carousel-dot').removeClass('active');
        $('.carousel-dot[data-index="' + index + '"]').addClass('active');
    }

    // 移動到指定幻燈片
    function goToSlide(index) {
        // 處理邊界情況
        if (index >= slideCount) {
            index = 0;
        } else if (index < 0) {
            index = slideCount - 1;
        }

        currentIndex = index;
        const translateX = -currentIndex * 100 + '%';
        $slides.css('transform', 'translateX(' + translateX + ')');

        updateDots(currentIndex);
    }

    // 下一張
    function nextSlide() {
        if (!isHovering) {
            goToSlide(currentIndex + 1);
        }
    }

    // 上一張
    function prevSlide() {
        goToSlide(currentIndex - 1);
    }

    // 開始自動輪播
    function startAutoSlide() {
        autoSlideInterval = setInterval(nextSlide, 2000); // 每2秒切換一次
    }

    // 停止自動輪播
    function stopAutoSlide() {
        clearInterval(autoSlideInterval);
    }

    // 初始化
    createDots();
    startAutoSlide();

    // 事件監聽
    $('.carousel-arrow.left').click(function () {
        stopAutoSlide();
        prevSlide();
        startAutoSlide();
    });

    $('.carousel-arrow.right').click(function () {
        stopAutoSlide();
        nextSlide();
        startAutoSlide();
    });

    $('.carousel-dots').on('click', '.carousel-dot', function () {
        stopAutoSlide();
        const dotIndex = parseInt($(this).attr('data-index'));
        goToSlide(dotIndex);
        startAutoSlide();
    });

    // 鼠標懸停時暫停自動輪播並放大當前圖片
    $('.carousel-slide').hover(
        function () {
            isHovering = true;
            stopAutoSlide();
            $(this).css('transform', 'scale(1.02)');
        },
        function () {
            isHovering = false;
            $(this).css('transform', 'scale(1)');
            startAutoSlide();
        }
    );

    // 響應式調整
    $(window).resize(function () {
        const translateX = -currentIndex * 100 + '%';
        $slides.css('transform', 'translateX(' + translateX + ')');
    });
});