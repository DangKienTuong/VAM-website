import bcrypt from 'bcryptjs';
import { db } from './index';
import * as schema from './schema';

// Stable UUIDs for idempotent seeding
const IDS = {
  // Services
  svcCorporate: '11111111-1111-4111-8111-111111111101',
  svcStudent: '11111111-1111-4111-8111-111111111102',
  svcStaffing: '11111111-1111-4111-8111-111111111103',
  svcEnrollment: '11111111-1111-4111-8111-111111111104',
  svcConsulting: '11111111-1111-4111-8111-111111111105',
  // Programs
  prgCx: '22222222-2222-4222-8222-222222222201',
  prgMktSales: '22222222-2222-4222-8222-222222222202',
  prgCrm: '22222222-2222-4222-8222-222222222203',
  prgLeadership: '22222222-2222-4222-8222-222222222204',
  prgCareer: '22222222-2222-4222-8222-222222222205',
  prgDigital: '22222222-2222-4222-8222-222222222206',
  // Users
  usrAdmin: '33333333-3333-4333-8333-333333333301',
  usrCons1: '33333333-3333-4333-8333-333333333302',
  usrCons2: '33333333-3333-4333-8333-333333333303',
  usrInstructor: '33333333-3333-4333-8333-333333333304',
  usrExpert: '33333333-3333-4333-8333-333333333305',
  usrLearner: '33333333-3333-4333-8333-333333333306',
  // Pool
  poolMain: '44444444-4444-4444-8444-444444444401',
  // Podcast
  podSeries1: '55555555-5555-4555-8555-555555555501',
  podEp1: '55555555-5555-4555-8555-555555555502',
  podEpTest: '55555555-5555-4555-8555-555555555503',
  // Partner
  partnerDemo: '66666666-6666-4666-8666-666666666601',
  partnerLink1: '66666666-6666-4666-8666-666666666602',
  // M2 Course
  course1: '77777777-7777-4777-8777-777777777701',
  lesson1: '77777777-7777-4777-8777-777777777711',
  lesson2: '77777777-7777-4777-8777-777777777712',
  lesson3: '77777777-7777-4777-8777-777777777713',
  // M3 Expert
  expProfile1: '88888888-8888-4888-8888-888888888801',
  expSvc1: '88888888-8888-4888-8888-888888888811',
  expSvc2: '88888888-8888-4888-8888-888888888812',
};

async function seed() {
  console.log('[Seed] Starting VAM Group Web V2 idempotent seed...');

  // 1. Policy Version
  await db
    .insert(schema.policyVersions)
    .values({
      id: '99999999-9999-4999-8999-999999999901',
      versionCode: 'v2.1-2026-12',
      title: 'Thông báo quyền riêng tư VAM Group (v2.1)',
      summary:
        'Quy định về thu thập, lưu trữ, xử lý thông tin liên hệ, hội thoại AI, điều phối tư vấn viên, hồ sơ nghề nghiệp và cookie đối tác.',
      isActive: true,
    })
    .onDuplicateKeyUpdate({ set: { isActive: true } });

  // 2. Five Approved Services
  const serviceRows = [
    {
      id: IDS.svcCorporate,
      code: '01',
      slug: 'dao-tao-doanh-nghiep',
      title: 'Đào tạo doanh nghiệp',
      line: 'Phát triển năng lực đội ngũ theo yêu cầu công việc',
      audience:
        'Doanh nghiệp và tổ chức cần chuẩn hóa kỹ năng, nâng cao chất lượng phục vụ hoặc cải thiện phối hợp trong đội ngũ.',
      need: 'Đội ngũ có trình độ khác nhau; đào tạo chưa gắn với công việc; cần tổ chức chương trình nhất quán cho nhiều nhóm vị trí.',
      scopeJson: [
        { title: 'Khảo sát và thiết kế', text: 'Làm rõ mục tiêu, nhóm học viên, năng lực đầu vào và tình huống ứng dụng.' },
        { title: 'Nội dung phù hợp vị trí', text: 'Kỹ năng dịch vụ, làm việc, quản lý, ngoại ngữ, marketing và sales theo yêu cầu cùng năng lực giảng viên.' },
        { title: 'Tổ chức đào tạo', text: 'Phân nhóm, triển khai theo đợt và kết hợp bài tập từ bối cảnh làm việc.' },
        { title: 'Theo dõi sau chương trình', text: 'Đánh giá học tập và đề xuất nội dung củng cố theo phạm vi hợp tác.' },
      ],
      deliver: 'Đề cương, kế hoạch tổ chức, học liệu, bài tập ứng dụng và báo cáo đánh giá theo tiêu chí thống nhất.',
      method: 'Hợp tác theo chuyên đề hoặc kế hoạch đào tạo hằng năm. Có thể xác lập định hướng bằng MOU trước triển khai; thỏa thuận cụ thể làm rõ trách nhiệm và đầu ra.',
      metrics: 'Mức độ tham gia, hoàn thành bài tập, đánh giá trước và sau chương trình; chỉ số công việc khi có phương án đo lường phù hợp.',
      cta: 'Trao đổi mục tiêu đào tạo và quy mô đội ngũ để nhận đề xuất chương trình.',
      leafletUrl: '/documents/dao-tao-doanh-nghiep.pdf',
      sortOrder: 1,
    },
    {
      id: IDS.svcStudent,
      code: '02',
      slug: 'dao-tao-sinh-vien',
      title: 'Đào tạo sinh viên',
      line: 'Kết nối kỹ năng học tập với yêu cầu nghề nghiệp',
      audience: 'Trường đại học, cao đẳng và đơn vị giáo dục muốn bổ sung kỹ năng nghề nghiệp, trải nghiệm thực hành cho sinh viên.',
      need: 'Sinh viên cần hiểu yêu cầu công việc, có sản phẩm thực hành và chuẩn bị tốt hơn cho quá trình ứng tuyển.',
      scopeJson: [
        { title: 'Thiết kế theo nhóm người học', text: 'Lựa chọn nội dung theo ngành học, năm học và mục tiêu chương trình.' },
        { title: 'Kỹ năng nghề nghiệp', text: 'Kỹ năng làm việc, giao tiếp, nội dung, marketing và công cụ số theo chuyên đề phù hợp.' },
        { title: 'Chuẩn bị ứng tuyển', text: 'CV, phỏng vấn và định hướng phát triển năng lực cá nhân.' },
        { title: 'Thực hành và kết nối', text: 'Workshop, bài tập dự án và hoạt động với doanh nghiệp theo kế hoạch phối hợp.' },
      ],
      deliver: 'Đề cương, lịch triển khai, học liệu, bài tập hoặc sản phẩm thực hành và đánh giá hoàn thành.',
      method: 'Workshop, khóa chuyên đề hoặc chuỗi chương trình trong năm học. Hoạt động thực tập và kết nối việc làm được xác định theo điều kiện của từng chương trình.',
      metrics: 'Mức độ tham gia, chất lượng sản phẩm thực hành, hoàn thành chương trình và phản hồi của nhà trường, sinh viên.',
      cta: 'Trao đổi nhóm sinh viên và mục tiêu kỹ năng để xây dựng chương trình phù hợp.',
      leafletUrl: '/documents/dao-tao-sinh-vien.pdf',
      sortOrder: 2,
    },
    {
      id: IDS.svcStaffing,
      code: '03',
      slug: 'cung-ung-nhan-su',
      title: 'Cung ứng nhân sự',
      line: 'Kết nối nhân lực với nhu cầu triển khai của doanh nghiệp',
      audience: 'Doanh nghiệp cần bổ sung nhân sự theo vị trí, dự án hoặc kế hoạch phát triển đội ngũ.',
      need: 'Thiếu nguồn ứng viên phù hợp; yêu cầu công việc chưa rõ; nhân sự mới cần được bổ sung kỹ năng để tiếp nhận công việc.',
      scopeJson: [
        { title: 'Làm rõ nhu cầu', text: 'Xác định nhiệm vụ, tiêu chí vị trí, cơ chế làm việc và đầu mối quản lý.' },
        { title: 'Kết nối và sàng lọc', text: 'Đối chiếu năng lực ứng viên với yêu cầu thống nhất cùng doanh nghiệp.' },
        { title: 'Đào tạo bổ sung', text: 'Bổ sung kỹ năng theo yêu cầu vị trí và bối cảnh tổ chức khi có trong phạm vi hợp tác.' },
        { title: 'Hỗ trợ tiếp nhận', text: 'Phối hợp bàn giao, theo dõi phản hồi và điều chỉnh theo thỏa thuận.' },
      ],
      deliver: 'Bản yêu cầu vị trí, danh sách ứng viên theo tiêu chí, kế hoạch tiếp nhận và nội dung đào tạo bổ sung nếu có.',
      method: 'Hợp tác theo vị trí hoặc nhu cầu dự án. Mô hình cung ứng, trách nhiệm quản lý, điều kiện thay thế và chi phí được xác định trong thỏa thuận.',
      metrics: 'Tiến độ kết nối, mức độ phù hợp theo tiêu chí vị trí và phản hồi sau tiếp nhận.',
      cta: 'Gửi nhu cầu vị trí và thời gian dự kiến để trao đổi phương án nhân sự.',
      leafletUrl: '/documents/cung-ung-nhan-su.pdf',
      sortOrder: 3,
    },
    {
      id: IDS.svcEnrollment,
      code: '04',
      slug: 'hop-tac-tuyen-sinh',
      title: 'Hợp tác phát triển tuyển sinh',
      line: 'Hỗ trợ nhà trường kết nối người học với chương trình phù hợp',
      audience: 'Trường đại học và cơ sở giáo dục cần hỗ trợ truyền thông chương trình, hướng nghiệp và tổ chức hành trình tư vấn.',
      need: 'Thông tin chương trình chưa nhất quán; cần tiếp cận người học phù hợp và theo dõi quá trình từ quan tâm đến được tư vấn.',
      scopeJson: [
        { title: 'Kế hoạch tiếp cận', text: 'Làm rõ chương trình, đối tượng, mục tiêu và thời điểm triển khai.' },
        { title: 'Truyền thông chương trình', text: 'Xây dựng nội dung và hoạt động giới thiệu từ thông tin do nhà trường phê duyệt.' },
        { title: 'Tư vấn hướng nghiệp', text: 'Phối hợp hoạt động giúp người học hiểu lựa chọn học tập và yêu cầu nghề nghiệp.' },
        { title: 'Theo dõi người quan tâm', text: 'Thống nhất quy trình tiếp nhận, bàn giao và báo cáo với bộ phận tuyển sinh.' },
      ],
      deliver: 'Kế hoạch phối hợp, bộ nội dung đã duyệt, quy trình tiếp nhận người quan tâm và báo cáo theo giai đoạn.',
      method: 'Hợp tác theo chương trình hoặc kỳ tuyển sinh. Nhà trường phê duyệt thông tin, tiêu chí và quyết định tuyển sinh; phạm vi hỗ trợ của VAM được thống nhất trước triển khai.',
      metrics: 'Lượt quan tâm đủ tiêu chí, tỷ lệ được tư vấn và tiến độ hồ sơ trong phạm vi dữ liệu được chia sẻ.',
      cta: 'Trao đổi chương trình và kỳ tuyển sinh để xây dựng kế hoạch phối hợp.',
      leafletUrl: '/documents/hop-tac-tuyen-sinh.pdf',
      sortOrder: 4,
    },
    {
      id: IDS.svcConsulting,
      code: '05',
      slug: 'tu-van-va-trien-khai',
      title: 'Tư vấn chiến lược và triển khai',
      line: 'Kế hoạch kinh doanh gắn với nguồn lực thực hiện',
      audience: 'Doanh nghiệp cần xác định ưu tiên, cải thiện hoạt động phát triển khách hàng và bổ sung đội ngũ triển khai.',
      need: 'Mục tiêu đã có nhưng kế hoạch còn rời rạc; marketing và sales thiếu phối hợp; thiếu nhân sự hoặc cơ chế theo dõi tiến độ.',
      scopeJson: [
        { title: 'Xác định ưu tiên', text: 'Đánh giá mục tiêu, khách hàng, nguồn lực và vấn đề cần giải quyết.' },
        { title: 'Cụ thể hóa kế hoạch', text: 'Xây dựng hoạt động, phân công trách nhiệm và lựa chọn chỉ số theo dõi.' },
        { title: 'Triển khai theo chuyên môn', text: 'Kết hợp marketing, sales, CRM và tự động hóa theo bài toán và đội ngũ phụ trách.' },
        { title: 'Bố trí nhân sự thực thi', text: 'Đào tạo đội ngũ hiện có hoặc kết hợp cung ứng nhân sự vận hành theo vị trí.' },
      ],
      deliver: 'Bản đánh giá hiện trạng, kế hoạch triển khai theo giai đoạn, quy trình phối hợp và báo cáo tiến độ.',
      method: 'Tư vấn theo giai đoạn hoặc đồng hành triển khai định kỳ gắn với đội ngũ của doanh nghiệp.',
      metrics: 'Tiến độ các hạng mục ưu tiên, chất lượng phối hợp giữa marketing – sales và các chỉ số kinh doanh đã thống nhất.',
      cta: 'Chia sẻ mục tiêu kinh doanh và nguồn lực hiện có để cùng xác định lộ trình.',
      leafletUrl: '/documents/tu-van-va-trien-khai.pdf',
      sortOrder: 5,
    },
  ];

  for (const s of serviceRows) {
    await db
      .insert(schema.services)
      .values(s)
      .onDuplicateKeyUpdate({ set: { title: s.title, line: s.line, scopeJson: s.scopeJson, leafletUrl: s.leafletUrl } });
  }

  // 3. Six Approved Programs
  const programRows = [
    {
      id: IDS.prgCx,
      slug: 'trai-nghiem-khach-hang',
      serviceId: IDS.svcCorporate,
      serviceSlug: 'dao-tao-doanh-nghiep',
      tag: 'DỊCH VỤ & KHÁCH HÀNG',
      title: 'Nâng cao trải nghiệm khách hàng',
      summary: 'Giao tiếp, tư vấn và xử lý tình huống trong hành trình dịch vụ.',
      audience: 'Đội ngũ tư vấn, lễ tân, chăm sóc khách hàng và quản lý dịch vụ.',
      modulesJson: [
        'Nhận diện kỳ vọng và hành trình khách hàng',
        'Giao tiếp và tư vấn theo tình huống',
        'Xử lý phản hồi, phối hợp và chuyển giao',
        'Xây dựng chuẩn phục vụ phù hợp đơn vị',
      ],
      output: 'Bản đồ điểm chạm, kịch bản tình huống và checklist phục vụ để đơn vị tiếp tục hoàn thiện.',
      imageUrl: '/images/marketing.jpg',
      sortOrder: 1,
    },
    {
      id: IDS.prgMktSales,
      slug: 'marketing-sales',
      serviceId: IDS.svcCorporate,
      serviceSlug: 'dao-tao-doanh-nghiep',
      tag: 'MARKETING & SALES',
      title: 'Kết nối marketing và bán hàng',
      summary: 'Thống nhất khách hàng mục tiêu, thông điệp và quy trình chuyển giao.',
      audience: 'Đội ngũ marketing, sales, tư vấn và người quản lý kinh doanh.',
      modulesJson: [
        'Khách hàng mục tiêu và đề xuất giá trị',
        'Nội dung theo hành trình ra quyết định',
        'Tiêu chí lead và quy trình chuyển giao',
        'Theo dõi hoạt động và cải tiến phối hợp',
      ],
      output: 'Khung hành trình khách hàng và quy ước phối hợp marketing – sales theo bài tập của đơn vị.',
      imageUrl: '/images/marketing.jpg',
      sortOrder: 2,
    },
    {
      id: IDS.prgCrm,
      slug: 'crm-va-tu-dong-hoa',
      serviceId: IDS.svcCorporate,
      serviceSlug: 'dao-tao-doanh-nghiep',
      tag: 'QUY TRÌNH & CÔNG CỤ',
      title: 'CRM và tự động hóa trong công việc',
      summary: 'Chuẩn hóa cách theo dõi khách hàng trước khi ứng dụng công cụ.',
      audience: 'Quản lý, marketing, sales và bộ phận vận hành.',
      modulesJson: [
        'Chuẩn hóa dữ liệu và trạng thái khách hàng',
        'Thiết kế quy trình chăm sóc và phân công',
        'Nhận diện tác vụ có thể tự động hóa',
        'Thực hành luồng mẫu và nguyên tắc quản trị dữ liệu',
      ],
      output: 'Sơ đồ quy trình, danh mục dữ liệu và một kịch bản tự động hóa thực hành; triển khai hệ thống thật được xác định riêng.',
      imageUrl: '/images/marketing.jpg',
      sortOrder: 3,
    },
    {
      id: IDS.prgLeadership,
      slug: 'quan-ly-doi-ngu',
      serviceId: IDS.svcCorporate,
      serviceSlug: 'dao-tao-doanh-nghiep',
      tag: 'QUẢN LÝ & PHỐI HỢP',
      title: 'Năng lực quản lý đội ngũ',
      summary: 'Làm rõ mục tiêu, phân công, phản hồi và phối hợp trong nhóm.',
      audience: 'Quản lý tuyến đầu, trưởng nhóm và nhân sự chuẩn bị nhận vai trò quản lý.',
      modulesJson: [
        'Chuyển mục tiêu thành nhiệm vụ',
        'Giao việc và xác định trách nhiệm',
        'Phản hồi và hướng dẫn trong công việc',
        'Họp rà soát và giải quyết vướng mắc',
      ],
      output: 'Mẫu giao việc, khung phản hồi và kế hoạch ứng dụng theo nhóm.',
      imageUrl: '/images/workshop.jpg',
      sortOrder: 4,
    },
    {
      id: IDS.prgCareer,
      slug: 'san-sang-nghe-nghiep',
      serviceId: IDS.svcStudent,
      serviceSlug: 'dao-tao-sinh-vien',
      tag: 'KỸ NĂNG SINH VIÊN',
      title: 'Sẵn sàng cho hành trình nghề nghiệp',
      summary: 'Chuẩn bị CV, phỏng vấn và kỹ năng bước vào môi trường làm việc.',
      audience: 'Sinh viên và nhóm người học chuẩn bị thực tập, ứng tuyển.',
      modulesJson: [
        'Nhận diện năng lực và định hướng vị trí',
        'Viết CV theo yêu cầu công việc',
        'Thực hành phỏng vấn và phản hồi',
        'Giao tiếp, tác phong và kế hoạch phát triển',
      ],
      output: 'CV thực hành, phản hồi phỏng vấn và kế hoạch chuẩn bị nghề nghiệp; không cam kết việc làm.',
      imageUrl: '/images/workshop.jpg',
      sortOrder: 5,
    },
    {
      id: IDS.prgDigital,
      slug: 'digital-marketing-thuc-hanh',
      serviceId: IDS.svcCorporate,
      serviceSlug: 'dao-tao-doanh-nghiep',
      tag: 'NĂNG LỰC CHUYÊN MÔN',
      title: 'Digital Marketing thực hành',
      summary: 'Từ mục tiêu và khách hàng đến nội dung và kế hoạch kênh.',
      audience: 'Nhân sự mới trong marketing, nhóm kinh doanh và sinh viên chuyên ngành.',
      modulesJson: [
        'Mục tiêu, khách hàng và kênh tiếp cận',
        'Xây dựng thông điệp và ý tưởng nội dung',
        'Lập kế hoạch nội dung theo hành trình',
        'Đọc dữ liệu và đề xuất điều chỉnh',
      ],
      output: 'Bản brief và kế hoạch nội dung thực hành, được phản hồi trong phạm vi chương trình.',
      imageUrl: '/images/marketing.jpg',
      sortOrder: 6,
    },
  ];

  for (const p of programRows) {
    await db
      .insert(schema.programs)
      .values(p)
      .onDuplicateKeyUpdate({ set: { title: p.title, summary: p.summary, modulesJson: p.modulesJson } });
  }

  // 4. Activities / Cases
  const activityRows = [
    {
      id: 'aaaa1111-1111-4111-8111-111111111101',
      slug: 'workshop-cv',
      title: 'CV và chuẩn bị ứng tuyển',
      category: 'Đào tạo sinh viên',
      imageUrl: '/images/workshop.jpg',
      context: 'Workshop tại FPT Polytechnic được ghi nhận trong hồ sơ VAM.',
      work: 'Hoạt động chia sẻ về CV và trải nghiệm phỏng vấn, kết hợp trao đổi cùng sinh viên.',
      evidence: 'Hình ảnh chương trình và trao chứng nhận trong hồ sơ năng lực. Chưa có dữ liệu đối chiếu về kết quả tuyển dụng sau workshop.',
      serviceSlug: 'dao-tao-sinh-vien',
      approvedBy: 'VAM Group',
      sortOrder: 1,
    },
    {
      id: 'aaaa1111-1111-4111-8111-111111111102',
      slug: 'digital-marketing',
      title: 'Đào tạo Digital Marketing',
      category: 'Phát triển chuyên môn',
      imageUrl: '/images/marketing.jpg',
      context: 'Các hoạt động đào tạo và workshop Digital Marketing trong hồ sơ VAM.',
      work: 'Chia sẻ chuyên đề và hoạt động đào tạo gắn với thực hành nội dung và marketing.',
      evidence: 'Ảnh hoạt động và trao chứng nhận. Không sử dụng số liệu doanh thu hoặc hiệu suất quảng cáo chưa được đối chiếu.',
      serviceSlug: 'dao-tao-doanh-nghiep',
      approvedBy: 'VAM Group',
      sortOrder: 2,
    },
    {
      id: 'aaaa1111-1111-4111-8111-111111111103',
      slug: 'hop-tac-nha-truong',
      title: 'Hợp tác cùng cơ sở giáo dục',
      category: 'Hợp tác dài hạn',
      imageUrl: '/images/hop-tac.jpg',
      context: 'Ký kết hợp tác giữa Trường Cao đẳng Công nghệ Sài Gòn và VAM Academy trong hồ sơ năng lực.',
      work: 'Xác lập định hướng hợp tác, kết nối hoạt động đào tạo và nhu cầu của các bên.',
      evidence: 'Hình ảnh lễ ký kết. Mục tiêu, thời hạn và kết quả từng chương trình cần được mô tả theo thỏa thuận triển khai cụ thể.',
      serviceSlug: 'dao-tao-sinh-vien',
      approvedBy: 'VAM Group',
      sortOrder: 3,
    },
  ];

  for (const a of activityRows) {
    await db
      .insert(schema.activities)
      .values(a)
      .onDuplicateKeyUpdate({ set: { title: a.title, context: a.context, evidence: a.evidence } });
  }

  // 5. Blog Posts
  const postRows = [
    {
      id: 'bbbb1111-1111-4111-8111-111111111101',
      slug: 'dau-ra-dao-tao',
      title: 'Thống nhất đầu ra trước khi tổ chức đào tạo',
      label: 'Đào tạo doanh nghiệp',
      intro: 'Một chương trình dễ đánh giá hơn khi hai bên thống nhất mục tiêu từ đầu.',
      sectionsJson: [
        ['Bắt đầu từ nhiệm vụ', 'Làm rõ đội ngũ cần thực hiện công việc nào và đang gặp khó khăn ở bước nào. Phân biệt thiếu kiến thức với vấn đề quy trình hoặc nguồn lực.'],
        ['Thiết kế bài tập ứng dụng', 'Đề cương cần có tình huống và bài tập phù hợp nhóm vị trí. Kết quả học tập có thể thể hiện qua một sản phẩm hoặc cách xử lý tình huống.'],
        ['Đánh giá theo điều kiện thực tế', 'Mức độ tham gia và hoàn thành bài tập là dữ liệu của khóa học. Thay đổi chỉ số công việc cần thêm dữ liệu nền, thời gian theo dõi và phối hợp của quản lý.'],
        ['Đồng hành sau chương trình', 'Xác định nội dung cần củng cố và lịch rà soát. Với kế hoạch dài hạn, cập nhật chương trình theo nhu cầu của đơn vị thay vì lặp nguyên nội dung cũ.'],
      ] as Array<[string, string]>,
      authorName: 'VAM Editorial',
      imageUrl: '/images/marketing.jpg',
      status: 'published',
      publishedAt: new Date('2026-12-01T09:00:00Z'),
    },
    {
      id: 'bbbb1111-1111-4111-8111-111111111102',
      slug: 'ket-noi-marketing-sales',
      title: 'Marketing và sales cần thống nhất điều gì?',
      label: 'Phát triển khách hàng',
      intro: 'Việc bàn giao khách hàng cần rõ người phụ trách, dữ liệu và bước tiếp theo.',
      sectionsJson: [
        ['Định nghĩa khách hàng phù hợp', 'Thống nhất tiêu chí để phân biệt lượt quan tâm với nhu cầu đủ điều kiện tư vấn. Tiêu chí nên gắn với sản phẩm, thị trường và nguồn lực bán hàng.'],
        ['Quy định cách bàn giao', 'Làm rõ ai nhận thông tin, khi nào cần phản hồi và dữ liệu nào phải có. Chọn một nơi theo dõi chung để hạn chế bỏ sót.'],
        ['Chọn công cụ sau quy trình', 'CRM và tự động hóa hỗ trợ thực hiện quy trình đã rõ. Trước khi chọn công cụ, cần xác định vai trò, trạng thái và dữ liệu tối thiểu.'],
        ['Rà soát bằng dữ liệu', 'Theo dõi chất lượng lead, tiến độ chăm sóc và chuyển đổi theo giai đoạn. Dùng dữ liệu để điều chỉnh hoạt động phối hợp thay vì chỉ đánh giá số lượng lead.'],
      ] as Array<[string, string]>,
      authorName: 'VAM Editorial',
      imageUrl: '/images/hop-tac.jpg',
      status: 'published',
      publishedAt: new Date('2026-12-05T09:00:00Z'),
    },
  ];

  for (const post of postRows) {
    await db
      .insert(schema.posts)
      .values(post)
      .onDuplicateKeyUpdate({ set: { title: post.title, intro: post.intro, sectionsJson: post.sectionsJson } });
  }

  // 6. Team Members / BOD (Per Handover v2.1: Tuấn Lê, Ms Thy, Will Nguyen — Exclude Đạt)
  const bodRows = [
    {
      id: 'cccc1111-1111-4111-8111-111111111101',
      slug: 'tuan-le',
      fullName: 'Tuấn Lê (Mr Tuấn)',
      initials: 'TL',
      roleTitle: 'Founder & CEO VAM Group',
      bio: 'Giảng dạy, huấn luyện, điều hành và tư vấn cho doanh nghiệp và tổ chức giáo dục theo hồ sơ VAM.',
      scopeNote: 'Định hướng chiến lược đào tạo, kết nối hợp tác doanh nghiệp – nhà trường và giám sát chất lượng chương trình.',
      relatedServiceSlug: 'dao-tao-doanh-nghiep',
      isBod: true,
      sortOrder: 1,
    },
    {
      id: 'cccc1111-1111-4111-8111-111111111102',
      slug: 'ms-thy',
      fullName: 'Ms Thy',
      initials: 'MT',
      roleTitle: 'Ban điều hành VAM Group',
      bio: 'Điều phối vận hành chương trình đào tạo, phát triển hợp tác giáo dục và kết nối đội ngũ chuyên gia trong hệ sinh thái VAM.',
      scopeNote: 'Hồ sơ chức danh đầy đủ và ảnh chân dung chính thức sẽ được cập nhật khi VAM bàn giao asset production.',
      relatedServiceSlug: 'hop-tac-tuyen-sinh',
      isBod: true,
      sortOrder: 2,
    },
    {
      id: 'cccc1111-1111-4111-8111-111111111103',
      slug: 'will-nguyen',
      fullName: 'Will Nguyen',
      initials: 'WN',
      roleTitle: 'Tư vấn & Triển khai Marketing, CRM và Tự động hóa',
      bio: 'Hơn 7 năm kinh nghiệm marketing, từng giữ vai trò quản lý và tham gia tư vấn theo dự án. Chuyên môn gồm marketing tăng trưởng, phát triển khách hàng, CRM, tự động hóa và phối hợp sales.',
      scopeNote: 'Phạm vi hợp tác đề xuất: đóng góp vận hành, giảng dạy và triển khai marketing. Vai trò chính thức và phần việc trong từng dự án được VAM thống nhất.',
      relatedServiceSlug: 'tu-van-va-trien-khai',
      isBod: true,
      sortOrder: 3,
    },
  ];

  for (const m of bodRows) {
    await db
      .insert(schema.teamMembers)
      .values(m)
      .onDuplicateKeyUpdate({ set: { fullName: m.fullName, roleTitle: m.roleTitle, bio: m.bio } });
  }

  // 7. Documents
  const docRows = [
    {
      id: 'dddd1111-1111-4111-8111-111111111100',
      slug: 'profile-vam',
      title: 'Hồ sơ VAM Group tóm tắt',
      groupName: 'Giới thiệu',
      description: 'Tổng quan hệ sinh thái và cách hợp tác, 4 trang.',
      fileUrl: '/documents/profile-vam.pdf',
      version: 'v2.1',
      sortOrder: 1,
    },
    ...serviceRows.map((s, idx) => ({
      id: `dddd1111-1111-4111-8111-11111111110${idx + 1}`,
      slug: s.slug,
      title: s.title,
      groupName: 'Giải pháp',
      description: s.line,
      fileUrl: s.leafletUrl,
      version: 'v2.1',
      sortOrder: idx + 2,
    })),
  ];

  for (const d of docRows) {
    await db
      .insert(schema.documents)
      .values(d)
      .onDuplicateKeyUpdate({ set: { title: d.title, description: d.description, fileUrl: d.fileUrl } });
  }

  // 8. Podcast Series & Episodes
  await db
    .insert(schema.podcastSeries)
    .values({
      id: IDS.podSeries1,
      slug: 'chuyen-con-nguoi-va-to-chuc',
      title: 'Chuyện con người. Chuyện cùng phát triển.',
      description: 'Không gian trò chuyện về học tập, phát triển đội ngũ và thực hành kinh doanh.',
      status: 'published',
      sortOrder: 1,
    })
    .onDuplicateKeyUpdate({ set: { title: 'Chuyện con người. Chuyện cùng phát triển.' } });

  await db
    .insert(schema.podcastEpisodes)
    .values([
      {
        id: IDS.podEp1,
        seriesId: IDS.podSeries1,
        slug: 'dao-tao-den-ung-dung',
        title: 'Từ một buổi học đến thay đổi trong công việc',
        topicLabel: 'ĐÀO TẠO & ỨNG DỤNG',
        summary: 'Khung nội dung đề xuất. Audio và video sẽ được bổ sung sau khi tập được sản xuất và duyệt phát hành.',
        guestName: 'Đang cập nhật',
        hostName: 'VAM Podcast',
        durationSeconds: 0,
        mediaStatus: 'pending',
        mediaUrl: null,
        embedUrl: null,
        chaptersJson: [
          { time: '00:00', seconds: 0, title: 'Đội ngũ cần làm tốt hơn công việc nào?' },
          { time: '08:00', seconds: 480, title: 'Thiết kế thực hành và phản hồi ra sao?' },
          { time: '16:00', seconds: 960, title: 'Người quản lý đồng hành sau đào tạo như thế nào?' },
        ],
        transcript: null,
        questionsJson: [
          'Đội ngũ cần làm tốt hơn công việc nào?',
          'Thiết kế thực hành và phản hồi ra sao?',
          'Người quản lý đồng hành sau đào tạo như thế nào?',
        ],
        relatedBlogSlug: 'dau-ra-dao-tao',
        status: 'published',
        publishAt: new Date('2026-12-10T09:00:00Z'),
      },
      {
        id: IDS.podEpTest,
        seriesId: IDS.podSeries1,
        slug: 'player-test-draft',
        title: '[Nội bộ] Kiểm tra kỹ thuật Audio Player',
        topicLabel: 'KIỂM TRA KỸ THUẬT',
        summary: 'Tệp âm thanh kiểm tra kỹ thuật 12 giây — chỉ hiển thị trong Admin, không công khai cho khách hàng.',
        guestName: 'Internal QA',
        hostName: 'VAM Tech',
        durationSeconds: 12,
        mediaStatus: 'ready',
        mediaUrl: '/media/player-test.wav',
        embedUrl: null,
        chaptersJson: [
          { time: '00:00', seconds: 0, title: 'Mở đầu âm test' },
          { time: '00:06', seconds: 6, title: 'Nửa sau âm test' },
        ],
        transcript: 'Đây là tệp âm thanh kiểm tra kỹ thuật phục vụ nghiệm thu player của VAM Podcast.',
        questionsJson: ['Kiểm tra tua chapter, tốc độ phát và điều khiển bàn phím.'],
        relatedBlogSlug: 'dau-ra-dao-tao',
        status: 'draft',
        publishAt: null,
      },
    ])
    .onDuplicateKeyUpdate({ set: { title: 'Từ một buổi học đến thay đổi trong công việc' } });

  // 9. Approved AI Knowledge Sources
  const kbRows = [
    ...serviceRows.map((s, idx) => ({
      id: `eeee1111-1111-4111-8111-11111111110${idx + 1}`,
      title: `Dịch vụ: ${s.title}`,
      category: 'Dịch vụ',
      publicUrl: `/giai-phap/${s.slug}`,
      content: `${s.title} (${s.line}). Dành cho: ${s.audience} Nhu cầu thường gặp: ${s.need} Đầu ra: ${s.deliver} Hình thức hợp tác: ${s.method}`,
      keywords: `${s.title} ${s.slug} ${s.line} dịch vụ giải pháp vam`,
      status: 'published',
      version: 1,
    })),
    ...programRows.map((p, idx) => ({
      id: `eeee2222-2222-4222-8222-22222222220${idx + 1}`,
      title: `Chương trình: ${p.title}`,
      category: 'Chương trình đào tạo',
      publicUrl: `/chuong-trinh/${p.slug}`,
      content: `${p.title}: ${p.summary} Đối tượng: ${p.audience} Học phần: ${p.modulesJson.join('; ')}. Đầu ra: ${p.output}`,
      keywords: `${p.title} ${p.tag} ${p.slug} đào tạo khóa học chương trình`,
      status: 'published',
      version: 1,
    })),
    {
      id: 'eeee3333-3333-4333-8333-333333333301',
      title: 'Cách liên hệ, báo giá và quy trình hợp tác VAM',
      category: 'Chính sách',
      publicUrl: '/lien-he',
      content:
        'Chi phí phụ thuộc nội dung, quy mô, nhân sự và thời gian triển khai; VAM không công bố bảng giá cứng mà lập đề xuất sau khảo sát. Quy trình gồm 4 bước: Hiểu bài toán -> Thiết kế phương án -> Phối hợp thực hiện -> Đánh giá và phát triển. Liên hệ qua email info@vamgroup.vn hoặc hotline 0903 301 772 hoặc gửi form tại /lien-he.',
      keywords: 'giá chi phí báo giá liên hệ email hotline quy trình mou hợp tác tư vấn',
      status: 'published',
      version: 1,
    },
  ];

  for (const k of kbRows) {
    await db
      .insert(schema.knowledgeSources)
      .values(k)
      .onDuplicateKeyUpdate({ set: { content: k.content, keywords: k.keywords, status: 'published' } });
  }

  // 10. Users & Roles (Password for demo accounts: Vam@2026)
  const demoPassHash = await bcrypt.hash('Vam@2026', 10);
  const seedUsers = [
    {
      id: IDS.usrAdmin,
      email: 'admin@vamgroup.vn',
      passwordHash: demoPassHash,
      fullName: 'Quản trị VAM (Admin & Ops)',
      phone: '0903301772',
      organization: 'VAM Group',
      emailVerified: true,
      roles: ['admin', 'operations', 'publisher', 'reviewer', 'content_editor', 'partner_admin'],
    },
    {
      id: IDS.usrCons1,
      email: 'consultant1@vamgroup.vn',
      passwordHash: demoPassHash,
      fullName: 'Tư vấn viên Minh Anh',
      phone: '0901000001',
      organization: 'VAM Group',
      emailVerified: true,
      roles: ['consultant'],
    },
    {
      id: IDS.usrCons2,
      email: 'consultant2@vamgroup.vn',
      passwordHash: demoPassHash,
      fullName: 'Tư vấn viên Hoàng Nam',
      phone: '0901000002',
      organization: 'VAM Group',
      emailVerified: true,
      roles: ['consultant'],
    },
    {
      id: IDS.usrInstructor,
      email: 'instructor@vamgroup.vn',
      passwordHash: demoPassHash,
      fullName: 'Giảng viên Lan Hương',
      phone: '0901000003',
      organization: 'VAM Academy',
      emailVerified: true,
      roles: ['instructor'],
    },
    {
      id: IDS.usrExpert,
      email: 'expert@vamgroup.vn',
      passwordHash: demoPassHash,
      fullName: 'Chuyên gia Quốc Bảo',
      phone: '0901000004',
      organization: 'Độc lập',
      emailVerified: true,
      roles: ['expert'],
    },
    {
      id: IDS.usrLearner,
      email: 'learner@vamgroup.vn',
      passwordHash: demoPassHash,
      fullName: 'Học viên & Khách hàng Demo',
      phone: '0901000005',
      organization: 'Doanh nghiệp Demo',
      emailVerified: true,
      roles: ['member'],
    },
  ];

  for (const u of seedUsers) {
    await db
      .insert(schema.users)
      .values({
        id: u.id,
        email: u.email,
        passwordHash: u.passwordHash,
        fullName: u.fullName,
        phone: u.phone,
        organization: u.organization,
        emailVerified: u.emailVerified,
      })
      .onDuplicateKeyUpdate({ set: { fullName: u.fullName, emailVerified: true } });

    for (let i = 0; i < u.roles.length; i++) {
      await db
        .insert(schema.userRoles)
        .values({
          id: `${u.id.slice(0, 34)}${String(i).padStart(2, '0')}`,
          userId: u.id,
          role: u.roles[i],
          grantedBy: IDS.usrAdmin,
        })
        .onDuplicateKeyUpdate({ set: { role: u.roles[i] } });
    }
  }

  // 11. Consultant Pool & Profiles
  await db
    .insert(schema.consultantPools)
    .values({
      id: IDS.poolMain,
      code: 'general-advisory',
      name: 'Nhóm Tư vấn chung VAM',
      description: 'Pool chia lượt mặc định theo vòng tròn (round-robin) cho 5 trụ cột giải pháp VAM.',
      slaMinutes: 30,
      isActive: true,
    })
    .onDuplicateKeyUpdate({ set: { isActive: true } });

  for (const [id, name] of [
    [IDS.usrCons1, 'Tư vấn viên Minh Anh'],
    [IDS.usrCons2, 'Tư vấn viên Hoàng Nam'],
  ]) {
    await db
      .insert(schema.consultantProfiles)
      .values({
        userId: id,
        displayName: name,
        maxCapacity: 5,
        activeLoad: 0,
        isAvailable: true,
      })
      .onDuplicateKeyUpdate({ set: { displayName: name } });

    await db
      .insert(schema.consultantPoolMemberships)
      .values({
        id: `44445555-4444-4444-8444-${id.slice(-12)}`,
        poolId: IDS.poolMain,
        consultantUserId: id,
        isActive: true,
      })
      .onDuplicateKeyUpdate({ set: { isActive: true } });
  }

  // 12. Demo Partner & Allowlisted Affiliate Link
  await db
    .insert(schema.partners)
    .values({
      id: IDS.partnerDemo,
      code: 'partner-demo',
      name: 'Đối tác Giáo dục Demo',
      webhookSecret: 'vam-partner-demo-secret-2026',
      attributionWindowDays: 30,
      status: 'active',
    })
    .onDuplicateKeyUpdate({ set: { status: 'active' } });

  await db
    .insert(schema.partnerLinks)
    .values({
      id: IDS.partnerLink1,
      partnerId: IDS.partnerDemo,
      code: 'vam-partner-demo',
      label: 'Landing chương trình Đào tạo Doanh nghiệp',
      targetUrl: '/giai-phap/dao-tao-doanh-nghiep',
      allowedParamsJson: ['utm_campaign', 'utm_source'],
      status: 'approved',
    })
    .onDuplicateKeyUpdate({ set: { status: 'approved', targetUrl: '/giai-phap/dao-tao-doanh-nghiep' } });

  // 13. M2 Demo Course & Lessons
  await db
    .insert(schema.courses)
    .values({
      id: IDS.course1,
      slug: 'marketing-thuc-hanh',
      title: 'Marketing thực hành cho đội ngũ triển khai',
      tag: 'MARKETING & SALES',
      summary: 'Khóa học M2 minh họa quy trình đăng ký, cấp quyền học tập (entitlement) và theo dõi tiến độ.',
      description:
        'Chương trình giúp đội ngũ nắm vững cách xác định mục tiêu, phân tích khách hàng mục tiêu, xây dựng kế hoạch nội dung và đo lường chuyển đổi giữa marketing – sales.',
      instructorUserId: IDS.usrInstructor,
      instructorName: 'Giảng viên Lan Hương',
      durationLabel: '3 bài học mẫu · 90 phút',
      status: 'published',
    })
    .onDuplicateKeyUpdate({ set: { title: 'Marketing thực hành cho đội ngũ triển khai' } });

  const lessonRows = [
    {
      id: IDS.lesson1,
      courseId: IDS.course1,
      slug: 'bai-1',
      title: 'Bài 1: Xác định khách hàng mục tiêu & đề xuất giá trị',
      summary: 'Phân biệt nhóm khách hàng ưu tiên và xây dựng thông điệp cốt lõi.',
      content:
        'Nội dung bài học mẫu dành cho học viên đã được cấp quyền (entitlement). Bạn sẽ thực hành lập chân dung khách hàng mục tiêu, làm rõ vấn đề ưu tiên và hoàn thiện bản đề xuất giá trị một trang.',
      durationMinutes: 30,
      sortOrder: 1,
    },
    {
      id: IDS.lesson2,
      courseId: IDS.course1,
      slug: 'bai-2',
      title: 'Bài 2: Hành trình khách hàng & điểm chạm nội dung',
      summary: 'Kết nối mục tiêu kinh doanh với từng giai đoạn ra quyết định.',
      content:
        'Xây dựng bản đồ điểm chạm từ nhận biết, cân nhắc đến đăng ký tư vấn. Thống nhất tiêu chí lead đủ điều kiện để bàn giao từ marketing sang sales.',
      durationMinutes: 30,
      sortOrder: 2,
    },
    {
      id: IDS.lesson3,
      courseId: IDS.course1,
      slug: 'bai-3',
      title: 'Bài 3: Đọc dữ liệu và cải tiến phối hợp',
      summary: 'Thiết lập báo cáo đơn giản để theo dõi chất lượng chuyển đổi.',
      content:
        'Thực hành đánh giá tỷ lệ chuyển đổi theo từng kênh, phát hiện điểm nghẽn trong khâu chăm sóc lead và lập kế hoạch tối ưu theo tuần.',
      durationMinutes: 30,
      sortOrder: 3,
    },
  ];

  for (const l of lessonRows) {
    await db
      .insert(schema.lessons)
      .values(l)
      .onDuplicateKeyUpdate({ set: { title: l.title, content: l.content } });
  }

  // 14. M3 Demo Approved Expert & Services
  await db
    .insert(schema.expertProfiles)
    .values({
      id: IDS.expProfile1,
      userId: IDS.usrExpert,
      slug: 'chuyen-gia-demo',
      displayName: 'Quốc Bảo (Chuyên gia độc lập)',
      headline: 'Cố vấn vận hành kinh doanh, CRM và chuyển đổi đội ngũ',
      bio: 'Hồ sơ chuyên gia độc lập thuộc marketplace M3 (tách biệt với trang Ban điều hành /chuyen-gia). Hỗ trợ rà soát quy trình bán hàng, KPI và đào tạo quản lý tuyến đầu.',
      domainsJson: ['Chiến lược kinh doanh', 'CRM & Tự động hóa', 'Quản lý đội ngũ'],
      isApproved: true,
      status: 'active',
    })
    .onDuplicateKeyUpdate({ set: { isApproved: true, displayName: 'Quốc Bảo (Chuyên gia độc lập)' } });

  await db
    .insert(schema.expertServices)
    .values([
      {
        id: IDS.expSvc1,
        expertId: IDS.expProfile1,
        title: 'Phiên rà soát quy trình Marketing – Sales (60 phút)',
        description: 'Đánh giá luồng bàn giao lead hiện tại và đề xuất 3 bước cải thiện ưu tiên.',
        durationMinutes: 60,
        feeNote: 'Theo thỏa thuận (M3 demo)',
      },
      {
        id: IDS.expSvc2,
        expertId: IDS.expProfile1,
        title: 'Tư vấn khung năng lực đội ngũ kinh doanh (90 phút)',
        description: 'Xác định tiêu chí đánh giá nhân sự và lộ trình đào tạo nội bộ.',
        durationMinutes: 90,
        feeNote: 'Theo thỏa thuận (M3 demo)',
      },
    ])
    .onDuplicateKeyUpdate({ set: { status: 'active' } });

  console.log('[Seed] Completed successfully.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
