// Original educational summaries. See OpenStax Anatomy & Physiology 2e,
// chapters 10 and 11; diagrams are simplified, not quantitative simulations.
const entry=(id,name,region,rig,action,origin,insertion,why,partner,aliases=[])=>({id,name,region,rig,action,origin,insertion,why,partner,aliases});
export const MUSCLE_ACTIONS=[
 entry("rectus","Rectus abdominis","Abdomen","trunk","Trunk flexion","Pubic crest and symphysis","Xiphoid process and costal cartilages 5–7","Shortening approximates the rib cage and pelvis, bending the trunk forward.","Erector spinae",["abdominals","rectus"]),
 entry("external-oblique","External oblique","Abdomen","rotate-left","Opposite-side trunk rotation","External surfaces of ribs 5–12","Linea alba, pubic tubercle and anterior iliac crest","Contraction of the right external oblique turns the thorax toward the left; the left internal oblique assists.","Opposite rotation by the other diagonal pair"),
 entry("internal-oblique","Internal oblique","Abdomen","rotate-right","Same-side trunk rotation","Thoracolumbar fascia, iliac crest and lateral inguinal ligament","Lower ribs, linea alba and pubis","The right internal oblique turns the thorax toward the right, assisted by the left external oblique.","Opposite rotation by the other diagonal pair"),
 entry("transversus","Transversus abdominis","Abdomen","compress","Abdominal compression","Lower costal cartilages, thoracolumbar fascia, iliac crest and inguinal ligament","Linea alba and pubic region","Transverse fibres tighten the abdominal wall like a corset, raising intra-abdominal pressure. Little visible joint movement is required.","Diaphragm and pelvic floor coordinate pressure"),
 entry("psoas-major","Psoas major","Abdomen","hip-flex","Hip flexion","T12–L5 vertebral region and lumbar transverse processes","Lesser trochanter of femur","With the pelvis stable, shortening draws the femur toward the trunk.","Gluteus maximus",["iliopsoas"]),
 entry("iliacus","Iliacus","Abdomen","hip-flex","Hip flexion","Iliac fossa","Lesser trochanter via iliopsoas tendon","The iliacus joins the psoas major tendon to flex the hip.","Gluteus maximus"),
 entry("psoas-minor","Psoas minor","Abdomen","trunk","Weak lumbar flexion","T12–L1 vertebral region","Iliopubic eminence and iliac fascia","When present, its shortening may assist weak lumbar flexion. It does not attach to the femur; no direct hip flexion.","Lumbar extensors"),
 entry("ql","Quadratus lumborum","Abdomen","sidebend","Ipsilateral lateral flexion","Iliac crest and iliolumbar ligament","Twelfth rib and lumbar transverse processes","When the pelvis is fixed, right-sided contraction bends the trunk to the right. It also stabilizes rib 12.","Contralateral lateral flexors"),
 entry("diaphragm","Diaphragm","Breathing","breath","Inspiration","Lower ribs, sternum and lumbar crura","Central tendon","Active fibres shorten, lowering the dome and increasing thoracic volume as air enters the lungs.","Elastic recoil helps quiet expiration"),
 entry("intercostals","External intercostals","Breathing","ribs","Rib elevation during inspiration","Inferior border of rib above","Superior border of rib below","With coordinated activation, the ribs rotate upward and outward, expanding the thoracic cage.","Interosseous internal intercostals assist forced expiration",["external intercostal"]),
 entry("biceps","Biceps brachii","Upper limb","elbow-flex","Elbow flexion","Supraglenoid tubercle and coracoid process","Radial tuberosity and bicipital aponeurosis","The tendon pulls on the radius, bringing the forearm toward the upper arm. Biceps also supinates the forearm.","Triceps brachii",["biceps"]),
 entry("triceps","Triceps brachii","Upper limb","elbow-extend","Elbow extension","Infraglenoid tubercle and posterior humerus","Olecranon of ulna","The posterior tendon pulls the olecranon, straightening the elbow.","Biceps brachii",["triceps"]),
 entry("deltoid","Deltoid (middle fibres)","Upper limb","shoulder","Shoulder abduction","Acromion (middle fibres)","Deltoid tuberosity","The middle fibres pull the humerus away from the trunk. Supraspinatus contributes to initiation; scapular movement also matters.","Shoulder adductors",["deltoid"]),
 entry("gluteus-max","Gluteus maximus","Lower limb","hip-extend","Hip extension","Posterior ilium, sacrum and coccyx","Iliotibial tract and gluteal tuberosity","Posterior pull extends the flexed thigh toward the anatomical position.","Iliopsoas"),
 entry("gluteus-med","Gluteus medius","Lower limb","hip-abduct","Hip abduction","External ilium","Greater trochanter","Lateral pull moves the thigh away from the midline and helps keep the pelvis level in single-leg stance.","Hip adductors"),
 entry("quadriceps","Quadriceps femoris","Lower limb","knee-extend","Knee extension","Anterior femur; rectus femoris also arises from the ilium","Tibial tuberosity via patella and patellar ligament","The quadriceps tendon transmits force through the patella to straighten the knee.","Hamstrings",["quadriceps","rectus femoris","vastus lateralis","vastus medialis","vastus intermedius"]),
 entry("hamstrings","Hamstrings","Lower limb","knee-flex","Knee flexion","Ischial tuberosity; short head of biceps femoris arises from femur","Proximal tibia or fibular head","Posterior pull bends the knee. Most hamstrings also extend the hip.","Quadriceps femoris",["biceps femoris","semitendinosus","semimembranosus"]),
 entry("gastrocnemius","Gastrocnemius","Lower limb","plantar","Ankle plantarflexion","Medial and lateral femoral condyles","Calcaneus via Achilles tendon","The calcaneal tendon pulls the heel, pointing the foot downward. Gastrocnemius also crosses the knee.","Tibialis anterior"),
 entry("soleus","Soleus","Lower limb","plantar","Ankle plantarflexion","Posterior proximal tibia and fibula","Calcaneus via Achilles tendon","The calf muscle pulls the heel through the Achilles tendon, assisting push-off.","Tibialis anterior"),
 entry("tibialis","Tibialis anterior","Lower limb","dorsi","Ankle dorsiflexion","Lateral proximal tibia and interosseous membrane","Medial cuneiform and base of first metatarsal","Its anterior tendon lifts the forefoot toward the shin; it also assists inversion.","Gastrocnemius and soleus")
];
const normalize=s=>String(s||"").toLowerCase().replace(/\b(right|left|muscle)\b/g,"").replace(/[^a-z0-9 ]/g," ").replace(/\s+/g," ").trim();
export function muscleActionForName(name){
 const n=normalize(name);
 return MUSCLE_ACTIONS.find(m=>[m.name,...m.aliases].some(a=>normalize(a)===n))?.id||null;
}
export function muscleForTopic(courseId,topicId,title=""){
 if(courseId==="an2"&&Number(topicId)===0)return "rectus";
 if(courseId==="an2"&&[6,9].includes(Number(topicId)))return "diaphragm";
 if(/respiratory physiology|mechanics of breathing/i.test(title))return "diaphragm";
 if(/skeletal muscle|muscle tissue|muscle contraction|muscle physiology|muscular system/i.test(title))return "biceps";
 return null;
}
export const MUSCLE_SOURCES=[
 ["Muscle interactions and names","https://openstax.org/books/anatomy-and-physiology-2e/pages/11-1-interactions-of-skeletal-muscles-their-fascicle-arrangement-and-their-lever-systems"],
 ["Abdominal wall and thorax","https://openstax.org/books/anatomy-and-physiology-2e/pages/11-4-axial-muscles-of-the-abdominal-wall-and-thorax"],
 ["Upper limb","https://openstax.org/books/anatomy-and-physiology-2e/pages/11-5-muscles-of-the-pectoral-girdle-and-upper-limbs"],
 ["Lower limb","https://openstax.org/books/anatomy-and-physiology-2e/pages/11-6-appendicular-muscles-of-the-pelvic-girdle-and-lower-limbs"]
];
