import random
from .prompt_templates import FB_TEMPLATES, TIK_TEMPLATES, SHOPEE_TEMPLATES, AI_VIDEO_SCENE_TEMPLATE, HASHTAG_SEED

def pick_random_styles(templates, count=6, ctx=None):
    out = []
    for i in range(count):
        t = random.choice(templates)
        text = t.format(**(ctx or {}))
        emojis = ['✨','🔥','💥','💡','👏','❤️','🎯']
        if random.random() < 0.6:
            text = random.choice(emojis) + ' ' + text
        out.append(text)
    return out

def generate_hashtags(product, n=8):
    seeds = HASHTAG_SEED.copy()
    title = (product.get('title') or '')
    for w in title.split()[:3]:
        seeds.append(w.replace(' ','').lower())
    random.shuffle(seeds)
    return ['#'+s for s in seeds[:n]]

def build_ai_video_prompt(context):
    scenes = []
    face_lock = 'ล็อคหน้าพร็อพ: ให้เป็นหน้าคนเดียวกันทั้ง 5 ซีน (same face 100%), แสดงอารมณ์เปลี่ยนเล็กน้อยตามเนื้อเรื่อง, แสงและผิวสม่ำเสมอ'
    for i in range(1,6):
        s = AI_VIDEO_SCENE_TEMPLATE.format(scene=context.get('scene',''), style=context.get('style',''), person_profile=context.get('person_profile',''), product=context.get('title',''))
        scenes.append(f"Scene {i} (12s): {s} {face_lock}")
    return '\\n\\n'.join(scenes)

def generate_all_prompts(product, scene, style, person_profile, ref_paths):
    context = {**product, 'scene':scene, 'style':style, 'person_profile':person_profile}
    fb_captions = pick_random_styles(FB_TEMPLATES, count=6, ctx=context)
    tik_captions = pick_random_styles(TIK_TEMPLATES, count=6, ctx=context)
    shopee_captions = pick_random_styles(SHOPEE_TEMPLATES, count=6, ctx=context)
    hashtags = generate_hashtags(product)
    ai_video_prompt = build_ai_video_prompt(context)
    voice_scripts = [f"{product.get('title','')} - voice script style {i+1}." for i in range(6)]
    return {
        'fb_captions': fb_captions,
        'tiktok_captions': tik_captions,
        'shopee_captions': shopee_captions,
        'hashtags': hashtags,
        'ai_video_prompt': ai_video_prompt,
        'voice_scripts': voice_scripts
    }
