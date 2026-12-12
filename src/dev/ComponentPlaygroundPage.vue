<template>
  <div class="playground">
    <section>
      <h2>Button</h2>
      <p>primary / full</p>
      <Button>登入</Button>
      <p>primary / hug</p>
      <Button width="hug">登入</Button>
    </section>

    <section>
      <p>secondary / full</p>
      <Button variant="secondary">登入</Button>
      <p>secondary / hug</p>
      <Button variant="secondary" width="hug">登入</Button>
    </section>

    <section>
      <p>outline / sm / hug</p>
      <Button variant="outline" size="sm" width="hug">修改</Button>
    </section>

    <section>
      <p>primary / disabled</p>
      <Button disabled>登入</Button>
      <p>secondary / disabled</p>
      <Button variant="secondary" disabled>登入</Button>
      <p>primary / hug / disabled</p>
      <Button width="hug" disabled>登入</Button>
    </section>
    <br />
    <section>
      <h2>UserMenuButton</h2>
      <p>點一下切換開關（目前：{{ isMenuOpen ? '打開' : '關閉' }}）</p>
      <UserMenuButton :open="isMenuOpen" @click="isMenuOpen = !isMenuOpen" />
    </section>
    <br />
    <section>
      <h2>UserMenu</h2>
      <p>點頭像打開選單；點「上傳作品」展開子項目；點選單外面關閉</p>
      <div class="user-menu-demo">
        <UserMenu />
      </div>
    </section>
    <br />
    <section>
      <h2>個人選單：開通創作者</h2>
      <ActivateCreatorButton />
    </section>
    <br />
    <section>
      <h2>SearchBar</h2>
      <SearchBar v-model="searchText" @search="lastSearch = $event" />
      <p>測試文字：{{ searchText }}</p>
      <p>最近一次搜尋文字：{{ lastSearch }}</p>
    </section>
    <br />
    <section>
      <h2>NotificationItem</h2>
      <p>點頁籤切換（目前：{{ notifyTab === 'notify' ? '通知' : '聊天' }}）</p>
      <div class="row">
        <NotificationItem
          button-type="notify"
          :active="notifyTab === 'notify'"
          :notice-number="999"
          @click="notifyTab = 'notify'"
        />
        <NotificationItem
          button-type="chat"
          :active="notifyTab === 'chat'"
          @click="notifyTab = 'chat'"
        />
      </div>
    </section>
    <br />
    <section>
      <h2>NotificationMenuItem</h2>
      <p>未讀（10 分鐘前）／已讀（昨天）／已讀（超過一個月顯示日期）</p>
      <div class="notification-menu-demo">
        <NotificationMenuItem
          unread
          type="notify"
          text="乙方使用者暱稱 已上傳「頭像（肩膀以上）」第一階段稿件，請於 5 天內確認。"
          :past-timestamp="Date.now() - 10 * 60 * 1000"
        />
        <NotificationMenuItem
          text="系統已代為確認「Q 版貼圖」第二階段稿件。"
          type="notify"
          :past-timestamp="Date.now() - 30 * 60 * 60 * 1000"
        />
        <NotificationMenuItem
          text="系統公告：平台將於週日凌晨進行維護。"
          type="notify"
          :past-timestamp="Date.now() - 40 * 24 * 60 * 60 * 1000"
        />
      </div>
      <p>對話：短訊息／長訊息（超出寬度變成「…」）</p>
      <div class="notification-menu-demo">
        <NotificationMenuItem
          type="chat"
          :user-photo="demoImage"
          user-name="XXX"
          order-title="頭像（肩膀以上）"
          chat-content="嗨嗨～您好"
          :past-timestamp="Date.now() - 10 * 60 * 1000"
        />
        <NotificationMenuItem
          type="chat"
          :user-photo="demoImage"
          user-name="使用者名稱"
          order-title="Q 版貼圖（一套 8 張）"
          chat-content="嗨嗨～您好，我現在準備好初稿了，麻煩您有空的時候看一下，有需要修改的地方再跟我說"
          :past-timestamp="Date.now() - 30 * 60 * 60 * 1000"
        />
      </div>
    </section>
    <br />
    <section>
      <h2>NotificationMenu</h2>
      <p>點鈴鐺打開；切換「通知／聊天」頁籤；按「全部標為已讀」後紅點和數字消失；點外面關閉</p>
      <div class="user-menu-demo">
        <NotificationMenu />
      </div>
    </section>
    <br />
    <section>
      <h2>ChatMessage</h2>
      <p>聊天室的一則訊息：對方／自己 × 文字／圖片（Figma 600:165）</p>
      <div class="chat-demo">
        <ChatMessage
          sender="other"
          :avatar-url="demoImage"
          text="你好！草稿預計 10/11 前上傳，有想補充的參考圖可以直接傳在這裡～"
          created-at="2026-10-29T14:02:00+08:00"
        />
        <ChatMessage
          sender="other"
          :avatar-url="demoImage"
          :image-url="demoMessageImage"
          created-at="2026-10-29T14:26:00+08:00"
        />
        <ChatMessage
          sender="mine"
          text="好的，我補一張服裝參考"
          created-at="2026-10-29T14:10:00+08:00"
        />
        <ChatMessage
          sender="mine"
          :image-url="demoMessageImage"
          created-at="2026-10-29T09:05:00+08:00"
        />
      </div>
    </section>
    <br />
    <section>
      <h2>ChatRoom</h2>
      <p>
        聊天室視窗（Figma 596:6564）。測試頁扮演「討論牆頁面」：把 mock 的訊息和「我是誰」傳進去；
        把 current-user-id 改成 MOCK_CHAT_ORDER.partner.id，左右會整個對調
      </p>
      <div class="chat-room-demo">
        <ChatRoom
          :avatar-url="MOCK_CHAT_ORDER.partner.avatar_url ?? demoImage"
          :other-name="MOCK_CHAT_ORDER.partner.nickname"
          :project-name="MOCK_CHAT_ORDER.item_title_snapshot"
          :messages="chatMessages"
          :current-user-id="MOCK_CURRENT_USER_ID"
          @send="onChatSend"
          @send-image="onChatSendImage"
        />
      </div>
    </section>
    <br />
    <section>
      <h2>Follow Button</h2>
      <p>點一下切換追蹤（目前：{{ isFollowed ? '已追蹤' : '未追蹤' }}）</p>
      <FollowButton :followed="isFollowed" @click="isFollowed = !isFollowed" />
    </section>
    <br />
    <section>
      <h2>GoogleAuthButton</h2>
      <GoogleAuthButton />
    </section>
    <br />
    <section>
      <h2>OrderFloatingButton</h2>
      <p>chat</p>
      <OrderFloatingButton status="chat" />
      <p>info</p>
      <OrderFloatingButton status="info" />
    </section>
    <section>
      <h2>CancelOrderLightbox</h2>
      <Button @click="showCancel = true">打開取消委託燈箱</Button>
      <p>送出的原因：{{ cancelReason }}</p>
      <CancelOrderLightbox
        v-if="showCancel"
        @close="showCancel = false"
        @submit="(reason) => ((cancelReason = reason), (showCancel = false))"
      />
    </section>
    <br />
    <section>
      <h2>FormInput</h2>
      <FormInput v-model="input" type="text">使用者ID</FormInput>
      <p>測試同步文字：{{ input }}</p>
      <p>email + 錯誤訊息（輸入 error 會出現錯誤）</p>
      <FormInput
        v-model="email"
        type="email"
        :error="email === 'error' ? '此 email 已被註冊' : ''"
      />
      <p>password</p>
      <FormInput v-model="password" type="password" />
      <p>readonly</p>
      <FormInput v-model="readonlyAccount" readonly>帳號</FormInput>
    </section>

    <section>
      <h2>FormTextarea</h2>
      <FormTextarea v-model="description">委託說明</FormTextarea>
      <p>測試同步文字：{{ description }}</p>
      <p>必填 + 字數上限 10（打到 10 個字就打不進去）</p>
      <FormTextarea v-model="limitedDescription" requirement="necessary" :text-limit="10">
        備註
      </FormTextarea>
      <p>選填</p>
      <FormTextarea v-model="optionalDescription" requirement="optional">補充說明</FormTextarea>
    </section>

    <section>
      <h2>FormSelect</h2>
      <p>必填</p>
      <FormSelect v-model="category" requirement="necessary" :options="CATEGORY_OPTIONS"
        >作品類型</FormSelect
      >
      <p>選填</p>
      <FormSelect v-model="purpose" requirement="optional" :options="PURPOSE_OPTIONS"
        >作品用途</FormSelect
      >
    </section>

    <section>
      <h2>FormCheckbox</h2>
      <FormCheckbox v-model="agreed">我了解刪除後無法復原，仍要刪除帳號</FormCheckbox>
      <p>目前：{{ agreed ? '已勾選' : '未勾選' }}</p>
    </section>

    <section>
      <h2>TabBar</h2>
      <TabBar
        v-model="ordersTab"
        :items="[
          { value: 'commissioned', label: '已委託' },
          { value: 'received', label: '已接案' },
        ]"
      />
      <p>目前：{{ ordersTab }}</p>
    </section>

    <section>
      <h2>EmptyState</h2>
      <EmptyState
        icon="icons/store.svg"
        title="尚未開通創作者模式"
        description="開通後即可在這裡查看接到的委託。"
      >
        <template #action><Button>前往開通</Button></template>
      </EmptyState>
    </section>

    <section>
      <h2>OptionButton</h2>
      <div class="row">
        <OptionButton v-model="deposit" name="deposit" value="30">30%</OptionButton>
        <OptionButton v-model="deposit" name="deposit" value="50">50%</OptionButton>
        <OptionButton v-model="deposit" name="deposit" value="0">無需先支付</OptionButton>
      </div>
      <p>目前：{{ deposit || '未選' }}</p>
    </section>

    <h2>ImageUploadSlot</h2>

    <section class="row">
      <div>
        <p>uploaded-cover</p>
        <ImageUploadSlot status="uploaded-cover" />
      </div>
      <div>
        <p>uploaded</p>
        <ImageUploadSlot status="uploaded" />
      </div>
      <div>
        <p>add</p>
        <ImageUploadSlot status="add" />
      </div>
    </section>

    <section>
      <p>uploaded-cover / 標記改序號</p>
      <ImageUploadSlot status="uploaded-cover" badge="1" />
      <p>uploaded-cover / 不顯示標記</p>
      <ImageUploadSlot status="uploaded-cover" :show-badge="false" />
    </section>

    <h2>AvatarUpload</h2>

    <section>
      <AvatarUpload />
      <AvatarUpload :image-url="sampleAvatarImg" title="上傳／更換大頭照" />
    </section>

    <h2>DropZone</h2>

    <section>
      <DropZone />
    </section>

    <h2>FilterChip</h2>

    <section class="row">
      <div>
        <p>filled</p>
        <FilterChip>一般貼文</FilterChip>
      </div>
      <div>
        <p>outline</p>
        <FilterChip variant="outline">半厚塗</FilterChip>
      </div>
    </section>

    <h2>HashtagLabel</h2>

    <section class="row">
      <div>
        <p>button</p>
        <HashtagLabel>#厚塗</HashtagLabel>
      </div>
      <div>
        <p>post</p>
        <HashtagLabel variant="post">#厚塗</HashtagLabel>
      </div>
    </section>

    <h2>CommercialTag</h2>

    <section>
      <CommercialTag />
    </section>

    <h2>StepNumber</h2>

    <section>
      <StepNumber :number="5" />
    </section>

    <h2>OpenStatusTag</h2>

    <section class="row">
      <div>
        <p>open</p>
        <OpenStatusTag :open="true" />
      </div>
      <div>
        <p>closed</p>
        <OpenStatusTag :open="false" />
      </div>
    </section>

    <h2>CategoryCard</h2>

    <!-- 卡片寬度跟著外層；這裡用 Figma 的 180px 測試。正式的類型圖片之後放 src/assets/ -->
    <section class="category-card-demo">
      <CategoryCard name="角色立繪" :image-url="demoImage" />
    </section>

    <h2>CategorySelect</h2>

    <!-- 面板會和最近一個有 position 的外層一樣寬，這裡模擬首頁放按鈕的那一列 -->
    <section class="row category-select-demo">
      <CategorySelect v-model="pickedCategory" button-type="category" />
      <CategorySelect v-model="pickedPurpose" button-type="purpose" />
    </section>
    <p>選到的 category_id：{{ pickedCategory || '（還沒選）' }}</p>
    <p>選到的 purpose_id：{{ pickedPurpose || '（還沒選）' }}</p>

    <h2>InfoBox</h2>

    <section>
      <InfoBox>請於 2026/10/03 23:59 前使用 ATM 轉帳至收款帳號付款。</InfoBox>
    </section>

    <h2>WarningBox</h2>

    <section>
      <p>paragraph</p>
      <WarningBox title="你還有尚未結束的委託">
        請等委託完成、取消或終止合作，並補齊所有款項後，再刪除帳號。
      </WarningBox>
      <p>list</p>
      <WarningBox
        title="刪除後無法復原"
        :items="[
          '將無法再登入此帳號，帳號 ID 也無法再次註冊使用',
          '個人頁、作品與可委託項目將不再公開顯示',
          '已完成或已取消的委託紀錄會保留，對方看到的是「已刪除的使用者」',
          '有進行中的委託或尚未補齊的款項時，無法刪除帳號',
        ]"
      />
    </section>

    <h2>SavedToast</h2>

    <section>
      <SavedToast />
    </section>

    <h2>DividerWithText</h2>

    <section>
      <DividerWithText />
    </section>

    <h2>MenuDivider</h2>

    <section>
      <MenuDivider />
    </section>

    <h2>OrderStatusTag</h2>

    <section class="row">
      <div>
        <p>awaiting-quote</p>
        <OrderStatusTag status="awaiting-quote" />
      </div>
      <div>
        <p>awaiting-payment</p>
        <OrderStatusTag status="awaiting-payment" />
      </div>
      <div>
        <p>in-progress</p>
        <OrderStatusTag status="in-progress" />
      </div>
      <div>
        <p>completed</p>
        <OrderStatusTag status="completed" />
      </div>
      <div>
        <p>cancelled</p>
        <OrderStatusTag status="cancelled" />
      </div>
      <div>
        <p>awaiting-top-up</p>
        <OrderStatusTag status="awaiting-top-up" />
      </div>
      <div>
        <p>top-up-pending-confirm</p>
        <OrderStatusTag status="top-up-pending-confirm" />
      </div>
      <div>
        <p>terminated</p>
        <OrderStatusTag status="terminated" />
      </div>
    </section>

    <h2>StageTag</h2>

    <section class="row">
      <div>
        <p>未確認 / 1</p>
        <StageTag :stage_no="1" />
      </div>
      <div>
        <p>已確認 / 1</p>
        <StageTag :stage_no="1" confirmed />
      </div>
      <div>
        <p>已確認 / 4</p>
        <StageTag :stage_no="4" confirmed />
      </div>
      <div>
        <p>未確認 / 5</p>
        <StageTag :stage_no="5" />
      </div>
    </section>

    <section>
      <h2>StageProgress</h2>
      <p>五點分段：目前在草稿</p>
      <div class="narrow"><StageProgress :current="1" /></div>
      <p>目前在線稿</p>
      <div class="narrow"><StageProgress :current="2" /></div>
      <p>目前在彩稿</p>
      <div class="narrow"><StageProgress :current="3" /></div>
      <p>目前在精稿</p>
      <div class="narrow"><StageProgress :current="4" /></div>
      <p>目前在完稿</p>
      <div class="narrow"><StageProgress :current="5" /></div>
      <p>三點分段：目前在精稿</p>
      <div class="narrow"><StageProgress :stages="[1, 4, 5]" :current="4" /></div>
    </section>

    <section class="wide">
      <h2>OrderCard</h2>
      <p>creator / 有金額 + 次要按鈕（查看類）</p>
      <OrderCard
        role="creator"
        status="awaiting-quote"
        title="頭像（肩膀以上）"
        counterpart="創作者暱稱 @creator_id"
        time-info="申請時間 2026 / 10 / 01　・　等待創作者報價"
        amount="NT$ 4,500"
      >
        <template #action>
          <Button variant="secondary" width="hug">查看委託</Button>
        </template>
      </OrderCard>
      <p>commissioner / 主要按鈕（需要使用者動手）</p>
      <OrderCard
        role="commissioner"
        status="awaiting-quote"
        title="全身立繪"
        counterpart="委託人暱稱 @commissioner_id"
        time-info="申請時間 2026 / 10 / 02　・　等待你報價"
        amount="NT$ 8,000"
      >
        <template #action>
          <Button width="hug">前往報價</Button>
        </template>
      </OrderCard>
      <p>沒有按鈕，改顯示狀態說明</p>
      <OrderCard
        role="creator"
        status="awaiting-payment"
        title="頭像（肩膀以上）"
        counterpart="創作者暱稱 @creator_id"
        time-info="申請時間 2026 / 10 / 01　・　等待委託人付款"
        amount="NT$ 4,500"
        status-note="等待委託人付款"
      />
      <p>標題太長會截斷</p>
      <OrderCard
        role="creator"
        status="in-progress"
        title="這是一個非常非常非常非常非常非常非常非常非常非常非常長的案件標題"
        counterpart="創作者暱稱 @creator_id"
        time-info="申請時間 2026 / 10 / 01"
        amount="NT$ 12,000"
      >
        <template #action>
          <Button variant="secondary" width="hug">查看委託</Button>
        </template>
      </OrderCard>
    </section>

    <section>
      <h2>WorkInfo</h2>
      <p>有標籤</p>
      <WorkInfo
        title="作品標題"
        description="這是一段用於版面設計與介面視覺測試的預設佔位文字，用來呈現真實的排版樣式、字體比例與文案行距效果。"
        :tags="['厚塗', '半厚塗', '賽璐珞', 'dsadas']"
      />
      <p>沒有標籤（標籤列不顯示）</p>
      <WorkInfo title="作品標題" description="只有標題與說明。" />
    </section>

    <section>
      <h2>SideMenuItem</h2>
      <p>點一下切換選中（目前：{{ activeSide }}）；橘字可以點，灰字不能點</p>
      <div class="narrow">
        <SideMenuItem
          v-for="item in sideMenu"
          :key="item.key"
          :title="item.title"
          :status="activeSide === item.key ? 'selected' : (item.status ?? 'default')"
          @click="activeSide = item.key"
        />
      </div>
    </section>

    <section>
      <h2>FollowUserRow</h2>
      <p>點按鈕切換追蹤；點頭像或名字（最後點的：{{ lastSelectedUser || '還沒點' }}）</p>
      <FollowUserRow
        v-for="user in MOCK_USERS"
        :key="user.id"
        :avatar-url="user.avatar_url"
        :nickname="user.nickname"
        :user-id="user.id"
        :followed="followedIds.includes(user.id)"
        @toggle-follow="toggleFollow(user.id)"
        @select="lastSelectedUser = user.nickname"
      />
    </section>

    <section>
      <h2>UserInfoBar</h2>
      <p>直式（預設）</p>
      <UserInfoBar
        :avatar-url="MOCK_USERS[0]!.avatar_url"
        :name="MOCK_USERS[0]!.nickname"
        :user-id="MOCK_USERS[0]!.id"
      />
      <p>橫式</p>
      <UserInfoBar
        :avatar-url="MOCK_USERS[0]!.avatar_url"
        :name="MOCK_USERS[0]!.nickname"
        :user-id="MOCK_USERS[0]!.id"
        layout="horizontal"
      />
      <p>沒有大頭照（顯示預設圖）</p>
      <UserInfoBar
        :avatar-url="MOCK_USERS[1]!.avatar_url"
        :name="MOCK_USERS[1]!.nickname"
        :user-id="MOCK_USERS[1]!.id"
      />
    </section>

    <section>
      <h2>WorkCard</h2>
      <p>點卡片：{{ lastWorkClick || '還沒點' }}</p>
      <div class="row work-card-demo">
        <div>
          <p>橫圖</p>
          <WorkCard
            :image-url="illustrationImg"
            title="作品名稱"
            :author-id="MOCK_USERS[0]!.id"
            :author-avatar-url="MOCK_USERS[0]!.avatar_url"
            @click="lastWorkClick = '橫圖'"
          />
        </div>
        <div>
          <p>直圖（高度跟著圖片比例）</p>
          <WorkCard
            :image-url="sampleAvatarImg"
            title="作品名稱很長很長很長很長很長"
            :author-id="MOCK_USERS[1]!.id"
            :author-avatar-url="MOCK_USERS[1]!.avatar_url"
            @click="lastWorkClick = '直圖'"
          />
        </div>
        <div>
          <p>可委託項目（type="commission-item"）</p>
          <WorkCard
            type="commission-item"
            :image-url="characterArtImg"
            title="委託項目名稱"
            :author-id="MOCK_USERS[0]!.id"
            :author-avatar-url="MOCK_USERS[0]!.avatar_url"
            @click="lastWorkClick = '可委託項目'"
          />
        </div>
      </div>
    </section>

    <section>
      <h2>ProfileWorkCard</h2>
      <p>最後一次事件：{{ lastProfileCardEvent || '還沒點' }}</p>
      <div class="row profile-work-card-demo">
        <div>
          <p>自己的專頁（有「⋯」）</p>
          <ProfileWorkCard
            :image-url="characterArtImg"
            title="作品標題"
            category="作品類型・用途"
            @select="lastProfileCardEvent = 'select'"
            @more="lastProfileCardEvent = 'more'"
          />
        </div>
        <div>
          <p>別人的專頁（沒有「⋯」）</p>
          <ProfileWorkCard
            :image-url="characterArtImg"
            title="作品標題很長很長很長很長很長很長"
            category="作品類型・用途"
            :show-more-menu="false"
            @select="lastProfileCardEvent = 'select'"
          />
        </div>
      </div>
    </section>

    <section>
      <h2>CommissionRules</h2>
      <p>點標題展開／收合</p>
      <CommissionRules title="作者簡介">
        你好，我是自由插畫家
        [姓名/筆名]。專注於角色設計、繪本創作與視覺插畫，擅長將抽象的情感與概念轉化為具體的視覺語言。作品曾參與多個品牌合作與展出，注重畫面細節與色彩的和諧。這裡是我紀錄靈感與發表新作的空間，歡迎私訊交流，接案與合作請聯繫
        [Email]。
      </CommissionRules>
    </section>

    <section class="wide">
      <h2>PaymentPlanCard</h2>
      <p>目前：{{ paymentPlan || '未選' }}</p>
      <div class="payment-plan-demo">
        <PaymentPlanCard
          v-model="paymentPlan"
          name="payment-plan"
          value="deposit"
          title="先付訂金（30%）"
          amount="NT$ 540"
          note="其餘 NT$ 1,260 於最終結算時補齊"
          disabled
        />
        <PaymentPlanCard
          v-model="paymentPlan"
          name="payment-plan"
          value="full"
          title="一次付清"
          amount="NT$ 1,800"
          note="全額由平台託管，最終結算時無需補款"
        />
      </div>
    </section>

    <section>
      <h2>CommissionItemOption</h2>
      <p>點一列展開＝選取，點別列時前一列自動收合（目前：{{ commissionItemId || '未選' }}）</p>
      <div class="commission-item-demo">
        <CommissionItemOption
          v-for="item in MOCK_COMMISSION_ITEMS"
          :key="item.item_id"
          v-model="commissionItemId"
          name="commission-item"
          :value="item.item_id"
          :title="item.title"
          :description="item.description"
          :price="item.price"
          :commercial-allowed="item.commercial_allowed"
        />
      </div>
    </section>

    <section>
      <h2>StageDeadlineRow</h2>
      <p>三點分段、可編輯（創作者報價時）：點日期框選日期，沒選的顯示「確認中」</p>
      <div class="stage-deadline-demo">
        <StageDeadlineRow v-model="demoStartDate" label="開始日期" editable />
        <StageDeadlineRow
          v-for="stage in THREE_POINT_STAGES"
          :key="stage"
          v-model="demoEditableDeadlines[stage]"
          :label="STAGE_LABEL[stage]"
          editable
        />
      </div>
      <p>目前的值：{{ demoStartDate || '（空）' }}／{{ demoEditableDeadlines }}</p>
      <p>五點分段、唯讀：有日期的顯示日期，沒日期的顯示「確認中」</p>
      <div class="stage-deadline-demo">
        <StageDeadlineRow model-value="2026-11-01" label="開始日期" :editable="false" />
        <StageDeadlineRow
          v-for="stage in FIVE_POINT_STAGES"
          :key="stage"
          :model-value="DEMO_READONLY_DEADLINES[stage]"
          :label="STAGE_LABEL[stage]"
          :editable="false"
        />
      </div>
    </section>

    <section>
      <h2>AmountRow</h2>
      <p>照補款卡排：應補付是這張卡的重點，加 emphasis</p>
      <div class="amount-row-demo">
        <AmountRow label="委託總額" value="NT$ 1,800" />
        <AmountRow label="已付款（訂金）" value="NT$ 540" />
        <AmountRow label="應補付" value="NT$ 1,260" emphasis />
        <AmountRow label="補款期限" value="2026 / 10 / 30 23:59" />
      </div>
    </section>

    <section>
      <h2>ApplyStepItem</h2>
      <p>
        點按鈕模擬捲到第幾塊：已經到過的黑點黑字，還沒到的灰點灰字（目前：第
        {{ demoApplyStep }} 塊）
      </p>
      <div class="apply-step-demo">
        <ApplyStepItem
          v-for="(title, index) in APPLY_STEP_TITLES"
          :key="title"
          :number="index + 1"
          :title="title"
          :reached="index + 1 <= demoApplyStep"
        />
      </div>
      <div class="row">
        <button v-for="n in 5" :key="n" type="button" @click="demoApplyStep = n">
          捲到第 {{ n }} 塊
        </button>
      </div>
    </section>
    <section>
      <h2>ActivationSteps</h2>
      <p>點下面的按鈕切換每一步完成了沒（最後點的 step key：{{ lastActivationAction || '無' }}）</p>
      <div class="wide">
        <ActivationSteps
          :phone-verified="demoActivation.verify"
          masked-phone="0912-***-678"
          :settings-done="demoActivation.settings"
          :has-commission-item="demoActivation.commissionItem"
          @action="(key) => (lastActivationAction = key)"
        />
      </div>
      <div class="row">
        <button type="button" @click="demoActivation.verify = !demoActivation.verify">
          切換 Step1
        </button>
        <button type="button" @click="demoActivation.settings = !demoActivation.settings">
          切換 Step2
        </button>
        <button
          type="button"
          @click="demoActivation.commissionItem = !demoActivation.commissionItem"
        >
          切換 Step3
        </button>
      </div>
    </section>

    <section>
      <h2>CommissionItemSelect</h2>
      <p>收合時只顯示目前選的項目；點「更換項目」展開全部項目，被選的那列有勾勾</p>
      <div class="wide">
        <CommissionItemSelect v-model="applyItemId" :items="applyItems" />
      </div>
    </section>

    <section class="wide">
      <h2>ScheduleCard</h2>
      <p>
        每種分段三張：確認中（不傳資料）、可編輯（創作者報價，可以改日期和報價）、已報價（唯讀有資料）
      </p>
      <div class="schedule-card-demo">
        <ScheduleCard stage-plan="五點分段" :deposit-percent="30" />
        <ScheduleCard
          v-model:quote-amount="demoQuote"
          v-model:start-date="demoScheduleStart"
          v-model:deadlines="demoFiveDeadlines"
          stage-plan="五點分段"
          :deposit-percent="30"
          editable
        />
        <ScheduleCard
          stage-plan="五點分段"
          :deposit-percent="30"
          :quote-amount="1800"
          start-date="2026-10-07"
          :deadlines="DEMO_FIVE_DEADLINES"
        />
        <ScheduleCard stage-plan="三點分段" :deposit-percent="30" />
        <ScheduleCard
          v-model:quote-amount="demoQuote"
          v-model:start-date="demoScheduleStart"
          v-model:deadlines="demoThreeDeadlines"
          stage-plan="三點分段"
          :deposit-percent="30"
          editable
        />
        <ScheduleCard
          stage-plan="三點分段"
          :deposit-percent="30"
          :quote-amount="1800"
          start-date="2026-10-07"
          :deadlines="DEMO_THREE_DEADLINES"
        />
      </div>
      <p>
        可編輯卡目前的值：報價 {{ demoQuote ?? '（空）' }}／開始 {{ demoScheduleStart || '（空）' }}
      </p>
    </section>

    <section class="wide">
      <h2>OrderSidePanel</h2>
      <p>
        三張：製作中五點（可終止，我是委託人）、製作中三點（不能終止，我是創作者）、已完成。
        三張共用同一個選中項目（目前：{{ demoPanelActive }}）；最後一次 select：{{
          lastPanelSelect || '（還沒點）'
        }}
      </p>
      <div class="side-panel-demo">
        <OrderSidePanel
          v-bind="toPanelProps(MOCK_ORDER_IN_PROGRESS, MOCK_STAGES_IN_PROGRESS)"
          viewer-role="commissioner"
          :active="demoPanelActive"
          @select="onPanelSelect"
        />
        <OrderSidePanel
          v-bind="toPanelProps(MOCK_ORDER_THREE_STAGE, MOCK_STAGES_THREE_STAGE)"
          viewer-role="creator"
          :active="demoPanelActive"
          @select="onPanelSelect"
        />
        <OrderSidePanel
          v-bind="toPanelProps(MOCK_ORDER_COMPLETED, MOCK_STAGES_COMPLETED)"
          viewer-role="commissioner"
          :active="demoPanelActive"
          @select="onPanelSelect"
        />
      </div>
    </section>

    <section class="wide">
      <h2>PaymentSummaryCard</h2>
      <p>
        三張：委託人待補款（Figma
        617:590）、創作者等待補款（沒有按鈕）、已終止（有終止說明）。後兩張的金額是隨便填的，不是照結算公式算的
      </p>
      <div class="payment-card-demo">
        <PaymentSummaryCard
          title="尚需補付 NT$ 1,260"
          status="awaiting-top-up"
          :rows="[
            { label: '委託總額', value: 'NT$ 1,800' },
            { label: '已付款（訂金）', value: 'NT$ 540' },
            { label: '應補付', value: 'NT$ 1,260', emphasis: true },
            { label: '補款期限', value: '2026 / 10 / 30 23:59' },
          ]"
          description="你選擇先付訂金，乙方已上傳最後階段稿件。補款入帳後即完成結案、解鎖原檔；到期後有 7 天等待期，期滿仍未補款，將以「最後階段未完成」結算：不收最後階段費用，你只能取得前一階段的無浮水印圖；結算後仍有欠款將鎖定帳號，付清後才會解鎖。"
        >
          <template #action>
            <Button width="hug" @click="lastPaymentAction = '前往補款'">前往補款</Button>
          </template>
        </PaymentSummaryCard>
        <PaymentSummaryCard
          title="等待委託人補款"
          status="awaiting-top-up"
          :rows="[
            { label: '委託總額', value: 'NT$ 1,800' },
            { label: '已撥款（訂金）', value: 'NT$ 540' },
            { label: '待撥款金額', value: 'NT$ 1,260', emphasis: true },
            { label: '委託人補款期限', value: '2026 / 10 / 30 23:59' },
          ]"
          description="委託人補款入帳後，待撥款金額會撥給你。"
        />
        <PaymentSummaryCard
          title="委託已終止"
          status="terminated"
          :note="'乙方使用者暱稱 於 2026/10/12 申請終止合作。\n原因：因個人因素無法繼續製作，抱歉。'"
          :rows="[
            { label: '委託人已付', value: 'NT$ 1,800' },
            { label: '創作者可得', value: 'NT$ 540' },
            { label: '委託人退款', value: 'NT$ 1,260', emphasis: true },
          ]"
        />
      </div>
      <p>最後一次按鈕：{{ lastPaymentAction || '（還沒點）' }}</p>
    </section>
    <section class="wide">
      <h2>ImageScrollList</h2>
      <p>外框高 500px。捲動停下會對齊某張圖頂端；第 2 張比外框高，要捲得到下半部。</p>
      <div style="height: 500px">
        <ImageScrollList
          :images="[
            'https://picsum.photos/seed/a/600/400',
            'https://picsum.photos/seed/b/600/1200',
            'https://picsum.photos/seed/c/600/400',
            'https://picsum.photos/seed/d/600/600',
          ]"
        />
      </div>
    </section>

    <section>
      <h2>SettlementPreview</h2>
      <p>退款是正數：標題「委託人退款」</p>
      <div class="settlement-demo">
        <SettlementPreview :paid="1800" :creator-earns="540" :refund="1260" />
      </div>
      <p>退款是負數：標題改成「委託人應補付」，數字顯示正數（金額是隨便填的）</p>
      <div class="settlement-demo">
        <SettlementPreview :paid="540" :creator-earns="900" :refund="-360" />
      </div>
    </section>

    <section>
      <h2>UploadStageInfo</h2>
      <p>五點分段，目前在草稿</p>
      <div class="upload-stage-demo">
        <UploadStageInfo :stage-no="1" deadline="2026-10-11" />
      </div>
      <p>三點分段，草稿已確認，目前在精稿（stage_no 是 4，不遞補）</p>
      <div class="upload-stage-demo">
        <UploadStageInfo :stage-no="4" deadline="2026-10-25" />
      </div>
    </section>

    <section class="wide">
      <h2>RatingCard</h2>
      <p>
        點星星選分數，沒選星時「送出評價」不能按。最後一次送出：{{ lastRating || '（還沒送出）' }}
      </p>
      <div class="payment-card-demo">
        <RatingCard
          rate-for="creator"
          @submit="(score) => (lastRating = `為創作者評 ${score} 星`)"
        />
        <RatingCard
          rate-for="commissioner"
          @submit="(score) => (lastRating = `為委託人評 ${score} 星`)"
        />
      </div>
    </section>

    <section class="wide">
      <h2>DiscussionTitleBar</h2>
      <p>
        委託人、創作者、已結案三種。視窗 1024px
        以下時創作者的按鈕只剩「＋」、提醒掉到第二排（拉窄視窗看）。最後一次 upload：{{
          lastUpload || '（還沒點）'
        }}
      </p>
      <div class="payment-card-demo">
        <DiscussionTitleBar role="commissioner" :is-closed="false" />
        <DiscussionTitleBar
          role="creator"
          :is-closed="false"
          @upload="lastUpload = new Date().toLocaleTimeString()"
        />
        <DiscussionTitleBar role="creator" :is-closed="true" />
      </div>
    </section>

    <section class="wide">
      <h2>DiscussionEmptyState</h2>
      <p>討論牆還沒有貼文時顯示。上面委託人、下面創作者。</p>
      <div class="payment-card-demo">
        <DiscussionEmptyState role="commissioner" />
        <DiscussionEmptyState role="creator" />
      </div>
    </section>

    <section class="wide">
      <h2>AppHeader</h2>
      <p>
        <label><input v-model="headerLoggedIn" type="checkbox" /> 已登入</label>
        ／版型跟著視窗寬度切換，拉窄看平板、手機版。
      </p>
      <AppHeader :logged-in="headerLoggedIn" />
    </section>

    <section class="wide">
      <h2>AppFooter</h2>
      <p>版型跟著視窗寬度切換：拉窄到 1023 以下看平板版、767 以下看手機版。</p>
      <AppFooter />
    </section>

    <section class="wide">
      <h2>DiscussionPostContent</h2>
      <p>
        照片高
        450px、寬照原圖比例，可拖拉、放開吸附左緣。點一張開預覽燈箱，從被點的那張開始；拖曳放開不會開。
      </p>
      <p>
        操作列：
        <label v-for="option in POST_ACTIONS" :key="option">
          <input v-model="postAction" type="radio" :value="option" />
          {{ option }}
        </label>
        ／最後一次按：{{ lastPostEvent || '（還沒按）' }}
      </p>
      <!-- 【流程①：點貼文照片】貼文 emit preview(index)，記到 previewIndex -->
      <DiscussionPostContent
        user-img-url="https://picsum.photos/seed/avatar/48/48"
        user-name="小明"
        user-id="xiaoming"
        upload-time-stamp="2026 / 11 / 8 14:30"
        :current-stage="1"
        :upload-image-url="uploadImageUrl"
        :action="postAction"
        @mod-request="lastPostEvent = 'modRequest（提出意見申請）'"
        @stage-confirm="lastPostEvent = 'stageConfirm（確認該階段審核）'"
        @preview="(index: number) => (previewIndex = index)"
      />
      <!-- 【流程②：previewIndex 有值就打開燈箱】用 v-if：每次打開都重建，startIndex 才會重新讀 -->
      <!-- 【流程③：按關閉】previewIndex 設回 null，燈箱消失 -->
      <ImagePreview
        v-if="previewIndex !== null"
        :images="uploadImageUrl"
        :start-index="previewIndex"
        @close="previewIndex = null"
      />
    </section>
    <!-- 登入頁做好前，用這裡假裝登入；要用 RouterLink 換頁，重新整理 store 會清空 -->
    <section>
      <h2>登入身份（假）</h2>
      <p>目前：{{ auth.currentUser?.nickname ?? '未登入' }}</p>
      <div>
        <button type="button" @click="auth.logOut()">登出</button>
        <button
          v-for="user in MOCK_USERS"
          :key="user.id"
          type="button"
          @click="auth.loginAs(user.id)"
        >
          {{ user.nickname }}
        </button>
      </div>
      <RouterLink to="/">前往首頁 →</RouterLink>
    </section>
  </div>
</template>

<script setup lang="ts">
import ImageScrollList from '@/features/explore/components/ImageScrollList.vue'
import Button from '@/shared/components/Button.vue'
import UserMenuButton from '@/layouts/components/header/UserMenuButton.vue'
import UserMenu from '@/layouts/components/header/UserMenu.vue'
import ActivateCreatorButton from '@/layouts/components/header/ActivateCreatorButton.vue'
import SearchBar from '@/layouts/components/header/SearchBar.vue'
import NotificationItem from '@/layouts/components/header/NotificationItem.vue'
import NotificationMenuItem from '@/layouts/components/header/NotificationMenuItem.vue'
import NotificationMenu from '@/layouts/components/header/NotificationMenu.vue'
import AppFooter from '@/layouts/components/AppFooter.vue'
import AppHeader from '@/layouts/components/header/AppHeader.vue'
import ChatMessage from '@/features/order/components/ChatMessage.vue'
import ChatRoom from '@/features/order/components/ChatRoom.vue'
import {
  MOCK_CHAT_ORDER,
  MOCK_CURRENT_USER_ID,
  MOCK_MESSAGES,
  MOCK_ORDER_COMPLETED,
  MOCK_ORDER_IN_PROGRESS,
  MOCK_ORDER_THREE_STAGE,
  MOCK_STAGES_COMPLETED,
  MOCK_STAGES_IN_PROGRESS,
  MOCK_STAGES_THREE_STAGE,
} from '@/mocks/order'
import demoMessageImage from '@/assets/purpose/game-art.webp'
import FollowButton from '@/shared/components/FollowButton.vue'
import FormInput from '@/shared/components/FormInput.vue'
import FormTextarea from '@/shared/components/FormTextarea.vue'
import FormSelect from '@/shared/components/FormSelect.vue'
import FormCheckbox from '@/shared/components/FormCheckbox.vue'
import OptionButton from '@/shared/components/OptionButton.vue'
import TabBar from '@/shared/components/TabBar.vue'
import EmptyState from '@/shared/components/EmptyState.vue'
import GoogleAuthButton from '@/features/account/components/GoogleAuthButton.vue'
import OrderFloatingButton from '@/features/order/components/OrderFloatingButton.vue'
import CancelOrderLightbox from '@/features/order/components/CancelOrderLightbox.vue'
import OrderStatusTag from '@/features/order/components/OrderStatusTag.vue'
import StageTag from '@/features/order/components/StageTag.vue'
import StageProgress from '@/features/order/components/StageProgress.vue'
import OrderCard from '@/features/order/components/OrderCard.vue'
import WorkInfo from '@/features/explore/components/WorkInfo.vue'
import ImageUploadSlot from '@/shared/components/ImageUploadSlot.vue'
import AvatarUpload from '@/shared/components/AvatarUpload.vue'
import DropZone from '@/shared/components/DropZone.vue'
import FilterChip from '@/shared/components/FilterChip.vue'
import HashtagLabel from '@/shared/components/HashtagLabel.vue'
import CommercialTag from '@/shared/components/CommercialTag.vue'
import StepNumber from '@/shared/components/StepNumber.vue'
import OpenStatusTag from '@/shared/components/OpenStatusTag.vue'
import CategoryCard from '@/features/explore/components/CategoryCard.vue'
import CategorySelect from '@/features/explore/components/CategorySelect.vue'
import InfoBox from '@/shared/components/InfoBox.vue'
import WarningBox from '@/shared/components/WarningBox.vue'
import SavedToast from '@/shared/components/SavedToast.vue'
import DividerWithText from '@/shared/components/DividerWithText.vue'
import MenuDivider from '@/shared/components/MenuDivider.vue'
import SideMenuItem from '@/shared/components/SideMenuItem.vue'
import FollowUserRow from '@/features/explore/components/FollowUserRow.vue'
import UserInfoBar from '@/shared/components/UserInfoBar.vue'
import WorkCard from '@/features/explore/components/WorkCard.vue'
import ProfileWorkCard from '@/features/explore/components/ProfileWorkCard.vue'
import CommissionRules from '@/features/explore/components/CommissionRules.vue'
import PaymentPlanCard from '@/features/order/components/PaymentPlanCard.vue'
import CommissionItemOption from '@/features/explore/components/CommissionItemOption.vue'
import { MOCK_COMMISSION_ITEMS } from '@/mocks/commissionItem'
import StageDeadlineRow from '@/features/order/components/StageDeadlineRow.vue'
import AmountRow from '@/features/order/components/AmountRow.vue'
import ApplyStepItem from '@/features/order/components/ApplyStepItem.vue'
import { STAGE_LABEL } from '@/features/order/stageLabel'
import type { ApplyItem, StageNo } from '@/features/order/types'
import { fetchApplyInfo } from '@/features/order/api'
import illustrationImg from '@/assets/category/illustration.webp'
import characterArtImg from '@/assets/category/character-art.webp'
import sampleAvatarImg from '@/assets/user/sample-avatar.png'
import { MOCK_USERS } from '@/mocks/user'
import { reactive, ref } from 'vue'
import { CATEGORY_OPTIONS, PURPOSE_OPTIONS } from '@/mocks/classification'
import ActivationSteps from '@/features/profile/components/ActivationSteps.vue'
import CommissionItemSelect from '@/features/order/components/CommissionItemSelect.vue'
import ScheduleCard from '@/features/order/components/ScheduleCard.vue'
import OrderSidePanel from '@/features/order/components/OrderSidePanel.vue'
import PaymentSummaryCard from '@/features/order/components/PaymentSummaryCard.vue'
import SettlementPreview from '@/features/order/components/SettlementPreview.vue'
import UploadStageInfo from '@/features/order/components/UploadStageInfo.vue'
import RatingCard from '@/features/order/components/RatingCard.vue'
import DiscussionTitleBar from '@/features/order/components/DiscussionTitleBar.vue'
import DiscussionEmptyState from '@/features/order/components/DiscussionEmptyState.vue'
import DiscussionPostContent from '@/features/order/components/DiscussionPostContent.vue'
import type { Order, OrderStage } from '@/features/order/types'
import ImagePreview from '@/features/order/components/ImagePreview.vue'
import { useAuthStore } from '@/features/account/store'
// 呼叫一次拿到 store 本身；不加 () 拿到的是「產生 store 的函式」，上面沒有 currentUser
const auth = useAuthStore()
const searchText = ref('')
const lastSearch = ref('')
const isMenuOpen = ref(false)
// NotificationItem 測試：記住目前選中哪個頁籤
const notifyTab = ref<'notify' | 'chat'>('notify')
const isFollowed = ref(false)
const input = ref('')
const email = ref('')
const password = ref('')
const readonlyAccount = ref('amilu_user')
const chatMessage = ref([...MOCK_MESSAGES])
const description = ref('')
const limitedDescription = ref('')
const optionalDescription = ref('')
const showCancel = ref(false)
const cancelReason = ref('')
const category = ref('2')
const purpose = ref('')
const pickedCategory = ref('')
const pickedPurpose = ref('')
const agreed = ref(false)
const deposit = ref('30')
// 測試圖借用 public/ 裡現有的圖。public/ 的檔案要由使用的地方自己接上 BASE_URL
const demoImage = import.meta.env.BASE_URL + 'picture/default-user-pic.png'
// ChatRoom 測試：複製一份 mock 訊息，送出時 push 進這份，不會改到 mock 本身
const chatMessages = ref([...MOCK_MESSAGES])
// 【ChatRoom 按送出時觸發】做出一則「我」傳的文字訊息。正式版改成呼叫 POST /orders/{id}/messages，push 後端回傳的那則
function onChatSend(text: string) {
  chatMessages.value.push({
    message_id: 'm_' + Date.now(), // 暫代後端產生的 id
    order_id: MOCK_CHAT_ORDER.order_id,
    sender_id: MOCK_CURRENT_USER_ID,
    content: text,
    image_url: null,
    created_at: new Date().toISOString(),
  })
}
// 【ChatRoom 選好圖片時觸發】只傳圖片：content 空字串，圖片用 createObjectURL 變成暫時網址來預覽
function onChatSendImage(file: File) {
  chatMessages.value.push({
    message_id: 'm_' + Date.now(),
    order_id: MOCK_CHAT_ORDER.order_id,
    sender_id: MOCK_CURRENT_USER_ID,
    content: '',
    image_url: URL.createObjectURL(file),
    created_at: new Date().toISOString(),
  })
}
// SideMenuItem 測試：委託討論牆的左側選單（spec/features.md 4.4）
const sideMenu = [
  { key: 'wall', title: '委託討論牆' },
  { key: 'item', title: '委託項目檢視' },
  { key: 'terminate', title: '申請終止合作', status: 'danger' as const },
  { key: 'terminate-locked', title: '申請終止合作', status: 'disabled' as const },
]
const activeSide = ref('wall')
// FollowUserRow 測試：記住哪些人被追蹤
const followedIds = ref<string[]>(['painter_01'])
const lastSelectedUser = ref('')
// 第二批組合元件測試：記住最後一次點擊、付款方案的選擇
const lastWorkClick = ref('')
const lastProfileCardEvent = ref('')
const paymentPlan = ref('deposit')
// CommissionItemOption 測試：預設選第一筆，模擬「從首頁點可委託項目卡片進來，預先展開被點的那列」
const commissionItemId = ref('ci_001')
// CommissionItemSelect 用：抓 ci_001 這位創作者的全部項目
const applyItemId = ref('ci_001')
const applyItems = ref<ApplyItem[]>([])
fetchApplyInfo('ci_001').then((info) => {
  applyItems.value = info?.items ?? []
})
// StageDeadlineRow 測試：三點分段 stage_no 是 1／4／5，不遞補
const THREE_POINT_STAGES: StageNo[] = [1, 4, 5]
const FIVE_POINT_STAGES: StageNo[] = [1, 2, 3, 4, 5]
const demoStartDate = ref('2026-11-01')
const demoEditableDeadlines = ref<Record<number, string>>({ 1: '2026-11-10', 4: '', 5: '' })
// ApplyStepItem 測試：五個區塊名稱取自 mockup「委託申請 Desktop」
const APPLY_STEP_TITLES = ['委託項目與規格', '需求描述', '授權範圍', '預算與時程', '確認委託內容']
const demoApplyStep = ref(1)
// ActivationSteps 測試：三個事實的開關，預設照 Figma 指示頁（只有 Step1 完成）；並記住最後點的 step key
const demoActivation = reactive({ verify: true, settings: false, commissionItem: false })
const lastActivationAction = ref('')
const DEMO_READONLY_DEADLINES: Record<StageNo, string> = {
  1: '2026-11-08',
  2: '2026-11-15',
  3: '',
  4: '',
  5: '2026-11-30',
}
// ScheduleCard 測試：可編輯的兩張共用報價和開始日期，各自有階段日期；已報價的兩張用 Figma 的範例日期
const demoQuote = ref<number | null>(1800)
const demoScheduleStart = ref('2026-10-07')
const demoFiveDeadlines = ref<Partial<Record<StageNo, string>>>({
  1: '2026-10-11',
  2: '2026-10-20',
  3: '2026-10-30',
  4: '2026-11-20',
  5: '2026-11-30',
})
const demoThreeDeadlines = ref<Partial<Record<StageNo, string>>>({
  1: '2026-10-11',
  4: '2026-10-20',
  5: '2026-11-30',
})
const DEMO_FIVE_DEADLINES = {
  1: '2026-10-11',
  2: '2026-10-20',
  3: '2026-10-30',
  4: '2026-11-20',
  5: '2026-11-30',
}
const DEMO_THREE_DEADLINES = { 1: '2026-10-11', 4: '2026-10-20', 5: '2026-11-30' }
// OrderSidePanel 測試：把 snake_case 的訂單和階段換成元件要的 camelCase props（正式版由頁面做這件事）
function toPanelProps(order: Order, stages: OrderStage[]) {
  const status = order.status
  // 左欄只用在正式委託後；等報價、等付款、已取消的案件不會進到這個畫面
  if (status !== 'in-progress' && status !== 'completed' && status !== 'terminated') {
    throw new Error(`OrderSidePanel 不支援狀態 ${status}`)
  }
  // 目前階段＝第一個未確認的階段（data-model.md 5.1）；全部確認了（已完成）就停在最後一個
  const current = stages.find((stage) => stage.confirm_status === '未確認') ?? stages.at(-1)!
  const toParty = (id: string) => {
    const user = MOCK_USERS.find((u) => u.id === id)!
    return { nickname: user.nickname, userId: user.id, avatarUrl: user.avatar_url }
  }
  return {
    creator: toParty(order.creator_id),
    commissioner: toParty(order.commissioner_id),
    title: order.item_title_snapshot,
    status,
    totalAmount: order.quote_amount ?? 0, // 討論牆只有契約成立後才進得來，那時一定有報價；?? 0 只是讓型別過
    revisionCount: order.revision_count_snapshot,
    stagePlan: order.stage_plan_snapshot,
    currentStage: current.stage_no,
    stageDeadline: current.deadline,
    closedAt: order.completed_at ?? order.terminated_at ?? undefined,
  }
}
const uploadImageUrl = [
  'https://picsum.photos/seed/p1/600/900',
  'https://picsum.photos/seed/p2/900/600',
  'https://picsum.photos/seed/p3/600/600',
  'https://picsum.photos/seed/p4/600/900',
  'https://picsum.photos/seed/p5/900/600',
]
// DiscussionPostContent 測試：切換操作列的四種樣子
const POST_ACTIONS = ['confirm', 'confirmed', 'awaiting-payment', 'none'] as const
const postAction = ref<(typeof POST_ACTIONS)[number]>('confirm')
const lastPostEvent = ref('')
const headerLoggedIn = ref(false)
const demoPanelActive = ref<'wall' | 'item'>('wall')
const lastPanelSelect = ref('')
// 【左欄選單被點時觸發】wall／item 換選中項目；terminate 只記下來（正式版是打開終止合作燈箱，不改 active）
function onPanelSelect(key: 'wall' | 'item' | 'terminate') {
  lastPanelSelect.value = key
  if (key !== 'terminate') demoPanelActive.value = key
}
// PaymentSummaryCard 測試：記住最後按了哪顆按鈕（正式版是跳到補款頁）
const lastPaymentAction = ref('')
// RatingCard 測試：記住最後一次送出的分數（正式版是送給後端）
const lastRating = ref('')
// DiscussionTitleBar 測試：記住最後一次按上傳的時間（正式版是打開上傳燈箱）
const lastUpload = ref('')
// DiscussionPostContent ＋ ImagePreview 測試：點的是第幾張（從 0 開始）；null＝燈箱關著
const previewIndex = ref<number | null>(null)
const ordersTab = ref<'commissioned' | 'received'>('commissioned')
function toggleFollow(id: string) {
  followedIds.value = followedIds.value.includes(id)
    ? followedIds.value.filter((followedId) => followedId !== id)
    : [...followedIds.value, id]
}
</script>

<style lang="scss" scoped>
.playground {
  max-width: 500px;
  padding: var(--space-3);
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

section {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
}

// 案件卡設計稿寬 888，比頁面的 500 寬，所以這一區放寬（小螢幕時不超出視窗）
.wide {
  width: min(888px, calc(100vw - 2 * var(--space-3)));
}

// 進度條設計稿寬 352
.narrow {
  width: 352px;
  max-width: 100%;
}
// 個人選單的面板對齊按鈕右邊、往左長，按鈕靠右放才看得到整個面板；
// 高度先撐開，展開後的面板才不會蓋到下一段元件
.user-menu-demo {
  display: flex;
  justify-content: flex-end;
  // min-height: 600px;
}
// 通知視窗寬 340px（Figma 514:1617）
.notification-menu-demo {
  width: 340px;
}
// 聊天室訊息：寬度約 Figma 600:165 的畫框；對方氣泡是白底，外面先墊淺灰才看得到（聊天視窗底色等 Figma）
.chat-demo {
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 400px;
  max-width: 100%;
  padding: 16px;
  background-color: var(--color-bg-subtle);
}
// 聊天室視窗寬 400px（Figma 596:6564）
.chat-room-demo {
  width: 400px;
  max-width: 100%;
}
.category-card-demo {
  width: 180px;
}

// 測試頁整頁限制 500px 寬，這一段刻意超出，才看得出平板／桌機的欄數
.category-select-demo {
  position: relative;
  width: min(1290px, calc(100vw - 2 * var(--space-3)));
}

// 瀑布流卡片設計稿寬 309；兩張並排、上緣對齊，才看得出高度跟著圖片比例
.work-card-demo {
  align-items: flex-start;
  & > div {
    width: 220px;
  }
}

// 個人頁作品卡設計稿寬 250
.profile-work-card-demo {
  align-items: flex-start;
  & > div {
    width: 220px;
  }
}

// 付款方案卡兩張並排（features.md 4.3），外層灰底同 Figma 展示
.payment-plan-demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: 16px;
  background: var(--color-bg-main);
}

// 寬度照 Figma 委託項目列的 336px
.commission-item-demo {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  width: 336px;
  max-width: 100%;
}

// 清單卡寬度照 Figma 指示頁的 888px；外層墊灰底，白卡才看得出邊界
.activation-demo {
  width: 888px;
  max-width: 100%;
  border-radius: 16px;
  background: var(--color-bg-main);
}

// 委託排程卡設計稿寬 432，放得下幾張就排幾張；外層墊灰底，白卡才看得出邊界
// 結算試算：設計稿寬 480
.settlement-demo {
  width: 480px;
  max-width: 100%;
}

// 本次上傳階段：設計稿寬 480（同結算試算，都在燈箱裡）
.upload-stage-demo {
  width: 480px;
  max-width: 100%;
}

// 款項卡、評分卡、討論牆標題列：設計稿在白底的右欄裡（卡片寬 808），一張一張往下排
.payment-card-demo {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-4);
  border-radius: 24px;
  background: var(--color-bg-page);
}

// 委託討論牆左欄：三張並排，外層灰底才看得到白卡
.side-panel-demo {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 360px));
  align-items: start;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: 16px;
  background: var(--color-bg-main);
}

.schedule-card-demo {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(432px, 100%), 432px));
  align-items: start;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: 16px;
  background: var(--color-bg-main);
}

.apply-step-demo {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}

// 寬度照 Figma 款項列的 760px，明細列之間 8px（同補款卡）
.amount-row-demo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 760px;
  max-width: 100%;
}

// 寬度照 Figma 排程列的 368px
.stage-deadline-demo {
  width: 368px;
  max-width: 100%;
}

// 小元件並排顯示
.row {
  display: flex;
  flex-direction: row;
  align-items: center;
  flex-wrap: wrap;
  // gap: var(--space-3);
}
</style>
